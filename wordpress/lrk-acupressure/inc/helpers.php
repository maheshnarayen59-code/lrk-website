<?php
/**
 * Formatting, pricing, WhatsApp and catalogue helpers shared by all templates.
 */
if ( ! defined( 'ABSPATH' ) ) { exit; }

/* -------------------------------------------------------------------------
 * Money
 * ---------------------------------------------------------------------- */

/** Format rupees with Indian digit grouping, e.g. 13499 → ₹13,499. */
function lrk_format_inr( $amount ) {
	$amount = (float) $amount;
	if ( ! is_finite( $amount ) ) { return '₹0'; }
	$negative = $amount < 0;
	$amount   = abs( $amount );
	$decimals = ( abs( $amount - round( $amount ) ) < 0.00001 ) ? 0 : 2;
	$formatted = number_format( $amount, $decimals, '.', '' );
	if ( $decimals ) {
		list( $int, $dec ) = explode( '.', $formatted );
	} else {
		$int = $formatted;
		$dec = '';
	}
	if ( strlen( $int ) > 3 ) {
		$last3 = substr( $int, -3 );
		$rest  = substr( $int, 0, -3 );
		$rest  = preg_replace( '/\B(?=(\d{2})+(?!\d))/', ',', $rest );
		$int   = $rest . ',' . $last3;
	}
	return ( $negative ? '-' : '' ) . '₹' . $int . ( $dec ? '.' . $dec : '' );
}

/**
 * Turn MRP + giving price into display values, or null when either is missing/invalid.
 * Mirrors lib/pricing.ts getPriceBreakdown().
 */
function lrk_price_breakdown( $mrp, $price ) {
	$mrp   = (float) $mrp;
	$price = (float) $price;
	if ( ! is_finite( $mrp ) || ! is_finite( $price ) || $mrp <= 0 || $price <= 0 || $price > $mrp ) {
		return null;
	}
	$discount = $mrp - $price;
	$has      = $discount > 0;
	return array(
		'mrp'                   => $mrp,
		'price'                 => $price,
		'mrp_label'             => lrk_format_inr( $mrp ),
		'price_label'           => lrk_format_inr( $price ),
		'has_discount'          => $has,
		'discount_amount'       => $discount,
		'discount_amount_label' => lrk_format_inr( $discount ),
		'discount_percent'      => $has ? (int) round( ( $discount / $mrp ) * 100 ) : 0,
	);
}

/* -------------------------------------------------------------------------
 * Products (WooCommerce backed) → template context arrays
 * ---------------------------------------------------------------------- */

/** URL of a category archive (always /categories/{slug}/ when the term exists). */
function lrk_category_url( $slug ) {
	$term = get_term_by( 'slug', $slug, 'product_cat' );
	if ( $term && ! is_wp_error( $term ) ) {
		$link = get_term_link( $term );
		if ( ! is_wp_error( $link ) ) { return $link; }
	}
	return home_url( '/categories/' . $slug . '/' );
}

function lrk_category_name( $slug ) {
	$data = lrk_category_data( $slug );
	if ( $data ) { return $data['name']; }
	$term = get_term_by( 'slug', $slug, 'product_cat' );
	return ( $term && ! is_wp_error( $term ) ) ? $term->name : $slug;
}

function lrk_category_short_name( $slug ) {
	$data = lrk_category_data( $slug );
	return $data ? $data['shortName'] : lrk_category_name( $slug );
}

/** Theme URL for a bundled catalogue image path, e.g. /images/products/x.webp. */
function lrk_asset_image( $path ) {
	if ( ! $path ) { return ''; }
	return get_template_directory_uri() . '/assets' . $path;
}

/**
 * Build the template context for a WooCommerce product.
 * Prices come from WooCommerce regular price (MRP) and sale price (LRK giving price).
 */
function lrk_product_ctx( $post = null ) {
	static $cache = array();
	$id = 0;
	if ( is_numeric( $post ) ) {
		$id = (int) $post;
	} elseif ( is_object( $post ) && isset( $post->ID ) ) {
		$id = (int) $post->ID;
	}
	if ( ! $id || ! function_exists( 'wc_get_product' ) ) { return null; }
	if ( isset( $cache[ $id ] ) ) { return $cache[ $id ]; }

	$wc = wc_get_product( $id );
	if ( ! $wc ) { return null; }

	$slug = $wc->get_slug();
	$data = lrk_product_data( $slug );

	// Category from WooCommerce terms, falling back to bundled metadata.
	$cat_slug = '';
	$terms    = get_the_terms( $id, 'product_cat' );
	if ( $terms && ! is_wp_error( $terms ) ) {
		foreach ( $terms as $term ) {
			if ( 'uncategorized' === $term->slug && count( $terms ) > 1 ) { continue; }
			$cat_slug = $term->slug;
			break;
		}
	}
	if ( ! $cat_slug && $data ) { $cat_slug = $data['category']; }

	// Image: WooCommerce featured image first, then bundled catalogue photo.
	$image     = get_the_post_thumbnail_url( $id, 'full' );
	$image_alt = get_post_meta( $id, '_lrk_image_alt', true );
	$fallback  = get_post_meta( $id, '_lrk_image_path', true );
	if ( ! $fallback && $data ) { $fallback = $data['image']; }
	if ( ! $image ) { $image = lrk_asset_image( $fallback ); }
	if ( ! $image_alt ) { $image_alt = $wc->get_name(); }

	$type = get_post_meta( $id, '_lrk_type', true );
	if ( ! $type && $data ) { $type = $data['type']; }
	if ( ! $type ) { $type = lrk_category_name( $cat_slug ); }

	$details = get_post_meta( $id, '_lrk_details', true );
	if ( ! is_array( $details ) ) { $details = array(); }
	$keywords = get_post_meta( $id, '_lrk_keywords', true );
	if ( ! is_array( $keywords ) ) { $keywords = array(); }

	$featured_meta = get_post_meta( $id, '_lrk_featured', true );
	$featured      = ( '1' === (string) $featured_meta || true === $featured_meta || 'yes' === $featured_meta )
		|| ( '' === $featured_meta && $data && ! empty( $data['featured'] ) );

	$short = $wc->get_short_description();
	if ( ! $short ) { $short = $data ? $data['description'] : ''; }
	$short = wp_strip_all_tags( $short );

	// Pricing. WooCommerce "regular price" = MRP, "sale price" = LRK giving price.
	$regular = (float) $wc->get_regular_price();
	$sale    = (float) $wc->get_sale_price();
	$price   = null;
	if ( $regular > 0 ) {
		$giving = ( $sale > 0 && $sale < $regular ) ? $sale : $regular;
		$price  = lrk_price_breakdown( $regular, $giving );
	}

	$ctx = array(
		'id'          => $id,
		'slug'        => $slug,
		'name'        => $wc->get_name(),
		'code'        => $wc->get_sku(),
		'url'         => get_permalink( $id ),
		'image'       => $image,
		'image_alt'   => $image_alt,
		'description' => $short,
		'type'        => $type,
		'details'     => array_values( $details ),
		'keywords'    => array_values( $keywords ),
		'featured'    => (bool) $featured,
		'order'       => (int) $wc->get_menu_order(),
		'category'    => $cat_slug,
		'cat_name'    => lrk_category_name( $cat_slug ),
		'cat_short'   => lrk_category_short_name( $cat_slug ),
		'cat_url'     => lrk_category_url( $cat_slug ),
		'price'       => $price,
		'regular'     => $regular,
		'sale'        => $sale,
	);

	$cache[ $id ] = $ctx;
	return $ctx;
}

/**
 * All imported catalogue products in curated catalogue order.
 * Returns array of lrk_product_ctx() arrays.
 */
function lrk_all_products_ctx() {
	static $all = null;
	if ( null !== $all ) { return $all; }
	$all = array();
	if ( ! function_exists( 'wc_get_products' ) ) { return $all; }
	$ids = wc_get_products( array(
		'limit'    => -1,
		'status'   => 'publish',
		'orderby'  => array( 'menu_order' => 'ASC', 'title' => 'ASC' ),
		'return'   => 'ids',
		'category' => array(), // all categories
	) );
	foreach ( $ids as $id ) {
		$ctx = lrk_product_ctx( $id );
		if ( $ctx ) { $all[] = $ctx; }
	}
	// Keep imported catalogue order first (menu_order), matching products.ts order via _lrk_order meta.
	usort( $all, function ( $a, $b ) {
		$oa = get_post_meta( $a['id'], '_lrk_order', true );
		$ob = get_post_meta( $b['id'], '_lrk_order', true );
		$oa = '' === $oa ? 9999 : (int) $oa;
		$ob = '' === $ob ? 9999 : (int) $ob;
		if ( $oa !== $ob ) { return $oa <=> $ob; }
		return strcasecmp( $a['name'], $b['name'] );
	} );
	return $all;
}

/** Featured products for the home page (max 8, curated order). */
function lrk_featured_products_ctx( $limit = 8 ) {
	$out = array();
	foreach ( lrk_all_products_ctx() as $p ) {
		if ( $p['featured'] ) { $out[] = $p; }
		if ( count( $out ) >= $limit ) { break; }
	}
	if ( count( $out ) < 4 ) {
		foreach ( lrk_all_products_ctx() as $p ) {
			if ( ! $p['featured'] ) { $out[] = $p; }
			if ( count( $out ) >= $limit ) { break; }
		}
	}
	return $out;
}

/* -------------------------------------------------------------------------
 * WhatsApp + contact links
 * ---------------------------------------------------------------------- */

function lrk_wa_url( $message, $which = 'primary' ) {
	$phone = ( 'secondary' === $which ) ? lrk_secondary_phone() : lrk_primary_phone();
	return 'https://wa.me/' . rawurlencode( $phone['whatsapp'] ) . '?text=' . rawurlencode( $message );
}

function lrk_wa_general( $which = 'primary' ) {
	return lrk_wa_url( 'Hello LRK, I would like to know more about your products.', $which );
}

function lrk_wa_wholesale( $which = 'primary' ) {
	return lrk_wa_url( 'Hello LRK, I have a bulk enquiry. Please guide me about product availability and pricing.', $which );
}

function lrk_wa_hyderabad_order( $which = 'primary' ) {
	return lrk_wa_url( 'Hello LRK, I am in Hyderabad and would like to enquire about placing an online order.', $which );
}

function lrk_wa_product( $name, $code = '' ) {
	$ref = $code ? $name . ' (Code: ' . $code . ')' : $name;
	return lrk_wa_url( 'Hello LRK, I am enquiring about ' . $ref . '. Please share current price and availability.' );
}

function lrk_wa_category( $name ) {
	return lrk_wa_url( 'Hello LRK, I would like to know more about your ' . $name . ' range. Please share available models, prices and current availability.' );
}

function lrk_tel_href( $tel ) {
	return 'tel:' . preg_replace( '/[^\d+]/', '', (string) $tel );
}

function lrk_mailto( $subject, $body = '' ) {
	$url = 'mailto:' . lrk_setting( 'email' ) . '?subject=' . rawurlencode( $subject );
	if ( $body ) { $url .= '&body=' . rawurlencode( $body ); }
	return $url;
}

/* -------------------------------------------------------------------------
 * Forms: shared option lists (mirrors src/lib/validation.ts)
 * ---------------------------------------------------------------------- */

function lrk_enquiry_subjects() {
	return array(
		'general'      => 'General product enquiry',
		'product'      => 'Enquiry about a specific product',
		'online-order' => 'Online order within Hyderabad',
		'wholesale'    => 'Wholesale / bulk enquiry',
		'store'        => 'Store visit / location',
		'other'        => 'Something else',
	);
}

function lrk_buyer_types() {
	return array(
		'Retailer / Reseller',
		'Clinic / Therapy centre',
		'Practitioner / Therapist',
		'Bulk / Institutional buyer',
		'Other',
	);
}

/* -------------------------------------------------------------------------
 * Store-info token replacement for lifted static page bodies
 * ---------------------------------------------------------------------- */

/**
 * Replace the original (confirmed) store details baked into the lifted page bodies
 * with whatever is saved in LRK Store Settings, so edits flow through everywhere.
 */
function lrk_apply_settings_tokens( $html ) {
	$primary   = lrk_primary_phone();
	$secondary = lrk_secondary_phone();
	$full      = lrk_address_line( true );
	$short     = lrk_address_line( false );

	$replace = array(
		'https://wa.me/919032519502'                                    => 'https://wa.me/' . $primary['whatsapp'],
		'https://wa.me/919396359701'                                    => 'https://wa.me/' . $secondary['whatsapp'],
		'tel:+919032519502'                                             => lrk_tel_href( $primary['tel'] ),
		'tel:+919396359701'                                             => lrk_tel_href( $secondary['tel'] ),
		'+91 90325 19502'                                               => $primary['label'],
		'+91 93963 59701'                                               => $secondary['label'],
		'acupressurelrk@gmail.com'                                      => lrk_setting( 'email' ),
		'https://www.instagram.com/lrk_acupressure_healthcare_sys/'     => lrk_setting( 'instagram_url' ),
		'@lrk_acupressure_healthcare_sys'                               => lrk_setting( 'instagram_handle' ),
		'S. No. 4-2-1061/1C, Ramkoti X Road, Opposite Majestic Cafe, Ramkoti / King Koti, Hyderabad, Telangana 500001, India' => $full,
		'S. No. 4-2-1061/1C, Ramkoti X Road, Opposite Majestic Cafe, Ramkoti / King Koti, Hyderabad, Telangana 500001' => $short,
		'9:00 AM – 9:30 PM'                                             => lrk_setting( 'hours_display' ),
		'Please call to confirm operating days.'                        => lrk_setting( 'hours_note' ),
	);
	return strtr( $html, $replace );
}

/** Page URL by slug (falls back to pretty path). */
function lrk_page_url( $slug ) {
	$page = get_page_by_path( $slug );
	if ( $page ) { return get_permalink( $page ); }
	return home_url( '/' . trim( $slug, '/' ) . '/' );
}

/** Front-end config for JS (phones, messages, sample flag, catalogue index, subjects). */
function lrk_frontend_config() {
	$products = array();
	foreach ( lrk_all_products_ctx() as $p ) {
		$products[] = array(
			'slug'      => $p['slug'],
			'name'      => $p['name'],
			'code'      => $p['code'],
			'category'  => $p['category'],
			'catName'   => $p['cat_name'],
			'catShort'  => $p['cat_short'],
			'type'      => $p['type'],
			'url'       => $p['url'],
			'image'     => $p['image'],
			'imageAlt'  => $p['image_alt'],
			'keywords'  => $p['keywords'],
			'details'   => $p['details'],
			'desc'      => $p['description'],
			'price'     => $p['price'] ? array(
				'priceLabel'          => $p['price']['price_label'],
				'mrpLabel'            => $p['price']['mrp_label'],
				'hasDiscount'         => $p['price']['has_discount'],
				'discountPercent'     => $p['price']['discount_percent'],
				'discountAmountLabel' => $p['price']['discount_amount_label'],
				'price'               => $p['price']['price'],
				'mrp'                 => $p['price']['mrp'],
			) : null,
		);
	}
	$categories = array();
	foreach ( lrk_categories_data() as $c ) {
		$categories[] = array(
			'slug'      => $c['slug'],
			'name'      => $c['name'],
			'shortName' => $c['shortName'],
			'summary'   => $c['summary'],
			'subgroups' => $c['subgroups'],
			'url'       => lrk_category_url( $c['slug'] ),
		);
	}
	return array(
		'samplePricing' => lrk_sample_pricing(),
		'primaryPhone'  => lrk_primary_phone(),
		'email'         => lrk_setting( 'email' ),
		'products'      => $products,
		'categories'    => $categories,
		'subjects'      => lrk_enquiry_subjects(),
		'catalogueUrl'  => lrk_page_url( 'catalogue' ),
		'homeUrl'       => home_url( '/' ),
		'layout'        => array(
			'catalogue' => array(
				'total'    => count( $products ),
				'emptyTitle'  => 'No products match these filters',
				'emptyText'   => 'Try a shorter search word or remove a filter. We stock a wider range than we can show online — send us the item you are looking for and our team will check availability for you.',
				'whatsapp'    => lrk_wa_general(),
			),
		),
	);
}
