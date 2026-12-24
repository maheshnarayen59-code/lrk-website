<?php
/**
 * SEO: document titles, meta description, canonical, Open Graph and JSON-LD.
 * Truthful rules: no prices in metadata / Product offers while sample pricing mode is ON.
 */
if ( ! defined( 'ABSPATH' ) ) { exit; }

function lrk_seo_page_data() {
	return lrk_data( 'seo' );
}

/** Resolve the active page key for the bundled static page copy. */
function lrk_seo_page_key() {
	if ( is_front_page() ) { return 'home'; }
	if ( is_page() ) {
		$slug = get_post_field( 'post_name', get_queried_object_id() );
		$map  = array(
			'catalogue'      => 'catalogue',
			'product-catalogue' => 'catalogue',
			'about'          => 'about',
			'about-lrk'      => 'about',
			'wholesale'      => 'wholesale',
			'contact'        => 'contact',
		);
		$key = $map[ $slug ] ?? ( 'home' === $slug ? 'home' : 'about' );
		return $key;
	}
	return '';
}

function lrk_seo_title( $title ) {
	$name = lrk_setting( 'business_name', 'LRK Acupressure Healthcare Systems' );
	if ( is_front_page() ) {
		return $name . ' | Acupressure, Sujok & Wellness Products in Hyderabad';
	}
	if ( is_singular( 'product' ) ) {
		$p = lrk_product_ctx( get_queried_object_id() );
		if ( $p ) {
			return $p['name'] . ( $p['code'] ? ' — Code ' . $p['code'] : '' ) . ' | ' . $name;
		}
	}
	if ( is_tax( 'product_cat' ) ) {
		$term = get_queried_object();
		if ( $term && ! is_wp_error( $term ) ) {
			$count = (int) $term->count;
			if ( $count > 0 ) {
				return $term->name . ' — ' . ( lrk_sample_pricing() ? 'Products & Range' : 'MRP, Price & Range' ) . ' | ' . $name;
			}
			return $term->name . ' — Range on Enquiry | ' . $name;
		}
	}
	if ( is_page() ) {
		$post = get_queried_object();
		if ( $post && lrk_is_policy_page( $post->ID ) ) {
			return $post->post_title . ' | ' . $name;
		}
		$key  = lrk_seo_page_key();
		$data = lrk_seo_page_data();
		if ( isset( $data[ $key ]['title'] ) ) { return $data[ $key ]['title']; }
		$post = get_queried_object();
		return ( $post ? $post->post_title : $title ) . ' | ' . $name;
	}
	if ( is_404() ) {
		return 'Page not found | ' . $name;
	}
	return $title;
}
add_filter( 'pre_get_document_title', 'lrk_seo_title' );

function lrk_meta_description() {
	$desc = '';
	if ( is_front_page() ) {
		$desc = lrk_setting( 'description' );
	} elseif ( is_singular( 'product' ) ) {
		$p = lrk_product_ctx( get_queried_object_id() );
		if ( $p ) {
			$parts = array( $p['description'] );
			if ( $p['price'] && ! lrk_sample_pricing() ) {
				$pr    = $p['price'];
				$parts[] = 'MRP ' . $pr['mrp_label'] . ', LRK price ' . $pr['price_label'] . ( $pr['has_discount'] ? ' (' . $pr['discount_percent'] . '% off).' : '.' );
			}
			$parts[] = 'Enquire on WhatsApp with LRK Acupressure Healthcare Systems, Ramkoti, Hyderabad. Single piece or bulk.';
			$desc    = implode( ' ', array_filter( $parts ) );
		}
	} elseif ( is_tax( 'product_cat' ) ) {
		$term = get_queried_object();
		if ( $term && ! is_wp_error( $term ) ) {
			$data = lrk_category_data( $term->slug );
			$sum  = $data ? $data['summary'] : '';
			$n    = (int) $term->count;
			if ( $n > 0 ) {
				$desc = trim( $sum . ' Browse ' . $n . ' products in the LRK ' . $term->name . ' range' . ( lrk_sample_pricing() ? '' : ' with MRP and LRK giving prices' ) . '. Single-piece and bulk enquiries welcome. Online orders within Hyderabad city only.' );
			} else {
				$desc = trim( $sum . ' Products in the LRK ' . $term->name . ' range are available on enquiry. Contact LRK Acupressure Healthcare Systems, Ramkoti, Hyderabad.' );
			}
		}
	} elseif ( is_page() ) {
		$post = get_queried_object();
		if ( $post && lrk_is_policy_page( $post->ID ) ) {
			$policy = lrk_policy_data( $post->post_name );
			$desc   = $policy ? $policy['summary'] : wp_strip_all_tags( $post->post_excerpt );
		} else {
			$key  = lrk_seo_page_key();
			$data = lrk_seo_page_data();
			$desc = $data[ $key ]['desc'] ?? '';
			if ( 'catalogue' === $key ) {
				$pc   = count( lrk_all_products_ctx() );
				$cc   = count( lrk_categories_data() );
				$desc = 'Browse the full LRK product catalogue: ' . $pc . ' products across ' . $cc . ' categories including acupressure mats, Sujok rings, magnetic belts, acupuncture needles, TENS stimulators, cupping sets, massagers, charts and books. Check prices and enquire on WhatsApp — single piece or bulk; wholesale and retail in Hyderabad.';
			}
			if ( $post && $post->post_content && ! lrk_seo_page_data()[ $key ]['desc'] ) {
				$desc = wp_strip_all_tags( $post->post_content );
			}
		}
	}
	if ( ! $desc && is_singular() ) {
		$desc = wp_strip_all_tags( get_the_excerpt( get_queried_object_id() ) );
	}
	return trim( preg_replace( '/\s+/', ' ', (string) $desc ) );
}

function lrk_canonical_url() {
	if ( is_front_page() ) { return home_url( '/' ); }
	if ( is_singular() ) { return get_permalink( get_queried_object_id() ); }
	if ( is_tax() || is_category() || is_tag() ) {
		$link = get_term_link( get_queried_object() );
		return is_wp_error( $link ) ? '' : $link;
	}
	return '';
}

function lrk_og_image() {
	$base = get_template_directory_uri() . '/assets/images';
	if ( is_singular( 'product' ) ) {
		$p = lrk_product_ctx( get_queried_object_id() );
		if ( $p && $p['image'] ) { return $p['image']; }
	}
	if ( is_tax( 'product_cat' ) ) {
		$data = lrk_category_data( get_queried_object()->slug );
		if ( $data && ( ! empty( $data['coverProduct'] ) || ! empty( $data['imageAlt'] ) ) ) { return lrk_asset_image( $data['image'] ); }
	}
	return $base . '/social/og-image.jpg';
}

/** Site-wide JSON-LD graph: Organization + WebSite + Store (built from LRK Store Settings). */
function lrk_site_graph() {
	static $graph = null;
	if ( null !== $graph ) { return $graph; }
	$home    = home_url( '/' );
	$primary = lrk_primary_phone();
	$second  = lrk_secondary_phone();
	$base    = get_template_directory_uri() . '/assets/images';
	$logo    = $base . '/brand/lrk-logo-full.png';
	$org_id  = $home . '#organization';
	$web_id  = $home . '#website';
	$store_id = $home . '#store';
	$phones  = array();
	foreach ( array( $primary, $second ) as $ph ) {
		$d = preg_replace( '/[^\d+]/', '', $ph['tel'] );
		if ( $d ) { $phones[] = $d; }
	}
	$graph = array(
		'@context' => 'https://schema.org',
		'@graph'   => array(
			array(
				'@type'         => 'Organization',
				'@id'           => $org_id,
				'name'          => lrk_setting( 'business_name' ),
				'alternateName' => lrk_setting( 'short_name' ),
				'url'           => home_url( '/' ),
				'logo'          => $logo,
				'image'         => $base . '/social/og-image.jpg',
				'description'   => lrk_setting( 'positioning' ),
				'email'         => lrk_setting( 'email' ),
				'telephone'     => $phones ? $phones[0] : '',
				'address'       => lrk_postal_address(),
				'sameAs'        => array( lrk_setting( 'instagram_url' ) ),
			),
			array(
				'@type'       => 'WebSite',
				'@id'         => $web_id,
				'url'         => home_url( '/' ),
				'name'        => lrk_setting( 'business_name' ),
				'description' => lrk_setting( 'tagline' ),
				'publisher'   => array( '@id' => $org_id ),
				'inLanguage'  => 'en-IN',
			),
			array(
				'@type'             => 'Store',
				'@id'               => $store_id,
				'name'              => lrk_setting( 'business_name' ),
				'url'               => home_url( '/' ),
				'image'             => array( $base . '/store/lrk-store.jpg', $base . '/social/og-image.jpg' ),
				'logo'              => $logo,
				'description'       => lrk_setting( 'positioning' ),
				'telephone'         => $phones,
				'email'             => lrk_setting( 'email' ),
				'address'           => lrk_postal_address(),
				'areaServed'        => array( '@type' => 'City', 'name' => lrk_setting( 'online_city', 'Hyderabad' ) ),
				'parentOrganization' => array( '@id' => $org_id ),
				'sameAs'            => array( lrk_setting( 'instagram_url' ) ),
				'hasMap'            => lrk_setting( 'directions_url' ),
				'knowsAbout'        => array(
					'Acupressure instruments',
					'Sujok acupressure instruments',
					'Magnetic therapy instruments',
					'Acupuncture products',
					'Cupping and Hijama sets',
					'Physiotherapy and rehabilitation equipment',
				),
			),
		),
	);
	return $graph;
}

function lrk_postal_address() {
	return array(
		'@type'           => 'PostalAddress',
		'streetAddress'   => trim( lrk_setting( 'address_line1' ) . ', ' . lrk_setting( 'address_line2' ) ),
		'addressLocality' => lrk_setting( 'address_locality' ),
		'addressRegion'   => lrk_setting( 'address_region' ),
		'postalCode'      => lrk_setting( 'address_postal' ),
		'addressCountry'  => 'IN',
	);
}

function lrk_print_jsonld( $data ) {
	if ( empty( $data ) ) { return; }
	echo '<script type="application/ld+json">' . wp_json_encode( $data, JSON_UNESCAPED_SLASHES | JSON_UNESCAPED_UNICODE ) . "</script>\n";
}

/** BreadcrumbList JSON-LD from [['name'=>..,'href'=>..]] (Home added automatically). */
function lrk_breadcrumb_jsonld( $items ) {
	$list = array(
		array( '@type' => 'ListItem', 'position' => 1, 'name' => 'Home', 'item' => home_url( '/' ) ),
	);
	$pos = 2;
	foreach ( $items as $item ) {
		$href = $item['href'] ?? '';
		$url  = $href ? ( preg_match( '#^https?://#', $href ) ? $href : home_url( $href ) ) : '';
		$row  = array( '@type' => 'ListItem', 'position' => $pos, 'name' => $item['name'] );
		if ( $url ) { $row['item'] = $url; }
		$list[] = $row;
		$pos++;
	}
	return array( '@context' => 'https://schema.org', '@type' => 'BreadcrumbList', 'itemListElement' => $list );
}

/** FAQPage JSON-LD. */
function lrk_faq_jsonld( $faqs ) {
	$entities = array();
	foreach ( $faqs as $faq ) {
		$entities[] = array(
			'@type'          => 'Question',
			'name'           => $faq['question'],
			'acceptedAnswer' => array( '@type' => 'Answer', 'text' => $faq['answer'] ),
		);
	}
	return array( '@context' => 'https://schema.org', '@type' => 'FAQPage', 'mainEntity' => $entities );
}

/** Product JSON-LD. Offers are omitted while sample pricing mode is ON. */
function lrk_product_jsonld( $p ) {
	$home = home_url( '/' );
	$data = array(
		'@context'    => 'https://schema.org',
		'@type'       => 'Product',
		'@id'         => $p['url'] . '#product',
		'name'        => $p['name'],
		'description' => $p['description'],
		'image'       => array( $p['image'] ),
		'url'         => $p['url'],
		'category'    => $p['cat_name'],
		'seller'      => array( '@id' => $home . '#organization' ),
	);
	if ( $p['code'] ) {
		$data['sku'] = $p['code'];
		$data['additionalProperty'] = array(
			array( '@type' => 'PropertyValue', 'name' => 'Catalogue reference', 'value' => $p['code'] ),
		);
	}
	if ( ! lrk_sample_pricing() && $p['price'] && $p['price']['price'] > 0 ) {
		$data['offers'] = array(
			'@type'         => 'Offer',
			'url'           => $p['url'],
			'price'         => $p['price']['price'],
			'priceCurrency' => 'INR',
			'seller'        => array( '@id' => $home . '#organization' ),
		);
	}
	return $data;
}

/** ItemList JSON-LD. */
function lrk_itemlist_jsonld( $products, $name, $url ) {
	$items = array();
	foreach ( array_values( $products ) as $i => $p ) {
		$items[] = array(
			'@type'    => 'ListItem',
			'position' => $i + 1,
			'url'      => $p['url'],
			'name'     => $p['name'],
		);
	}
	return array(
		'@context'        => 'https://schema.org',
		'@type'           => 'ItemList',
		'name'            => $name,
		'url'             => $url,
		'numberOfItems'   => count( $items ),
		'itemListElement' => $items,
	);
}

/** Print meta tags + site graph in <head>. */
function lrk_seo_head() {
	$desc = lrk_meta_description();
	$url  = lrk_canonical_url();
	$name = lrk_setting( 'business_name' );
	echo "\n<!-- LRK SEO -->\n";
	if ( $desc ) {
		echo '<meta name="description" content="' . esc_attr( $desc ) . '">' . "\n";
	}
	echo '<meta name="application-name" content="' . esc_attr( $name ) . '">' . "\n";
	echo '<meta name="author" content="' . esc_attr( $name ) . '">' . "\n";
	if ( $url ) {
		echo '<link rel="canonical" href="' . esc_url( $url ) . '">' . "\n";
	}
	$image = lrk_og_image();
	$title = wp_get_document_title();
	echo '<meta property="og:type" content="' . ( is_singular( 'product' ) ? 'product' : 'website' ) . '">' . "\n";
	echo '<meta property="og:site_name" content="' . esc_attr( $name ) . '">' . "\n";
	echo '<meta property="og:locale" content="en_IN">' . "\n";
	echo '<meta property="og:title" content="' . esc_attr( $title ) . '">' . "\n";
	if ( $desc ) { echo '<meta property="og:description" content="' . esc_attr( $desc ) . '">' . "\n"; }
	if ( $url ) { echo '<meta property="og:url" content="' . esc_url( $url ) . '">' . "\n"; }
	if ( $image ) { echo '<meta property="og:image" content="' . esc_url( $image ) . '">' . "\n"; }
	echo '<meta name="twitter:card" content="summary_large_image">' . "\n";
	echo '<meta name="twitter:title" content="' . esc_attr( $title ) . '">' . "\n";
	if ( $desc ) { echo '<meta name="twitter:description" content="' . esc_attr( $desc ) . '">' . "\n"; }
	if ( $image ) { echo '<meta name="twitter:image" content="' . esc_url( $image ) . '">' . "\n"; }

	lrk_print_jsonld( lrk_site_graph() );
	if ( is_front_page() ) {
		lrk_print_jsonld( lrk_faq_jsonld( lrk_faqs( 'home' ) ) );
	}
	if ( is_page( 'wholesale' ) ) {
		lrk_print_jsonld( lrk_faq_jsonld( lrk_faqs( 'wholesale' ) ) );
	}
}
add_action( 'wp_head', 'lrk_seo_head', 5 );
remove_action( 'wp_head', 'rel_canonical' );
remove_action( 'wp_head', 'wp_oembed_add_discovery_links' );

/** Robots: pending policy pages are noindex, follow. */
function lrk_robots( $robots ) {
	if ( is_page() && lrk_is_policy_page( get_queried_object_id() ) && lrk_policy_is_pending( get_queried_object_id() ) ) {
		$robots['noindex'] = true;
		$robots['follow']  = true;
		unset( $robots['index'] );
	}
	return $robots;
}
add_filter( 'wp_robots', 'lrk_robots', 20 );
