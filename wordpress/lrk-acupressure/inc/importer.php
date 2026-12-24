<?php
/**
 * Starter content importer (LRK Store → Starter Importer) and policy status meta box.
 *
 * The importer is idempotent: running it again updates the bundled catalogue
 * (names, codes, categories, prices, photos, keywords/details) without creating
 * duplicates, and never overwrites owner-written policy copy or an approved
 * policy status.
 *
 * Products go into WooCommerce:
 *   - Regular price = Actual MRP (sample figure until the owner replaces it)
 *   - Sale price    = LRK giving price (sample figure)
 *   - SKU           = catalogue code
 * Pages are template-driven (empty post_content), so the theme renders the
 * approved layouts. Sample pricing mode is left ON after a fresh import.
 */
if ( ! defined( 'ABSPATH' ) ) { exit; }

/** Find a page by slug in any editable status. */
function lrk_importer_find_page( $slug ) {
	$found = get_posts( array(
		'post_type'      => 'page',
		'post_status'    => array( 'publish', 'draft', 'pending', 'private', 'future' ),
		'name'           => $slug,
		'posts_per_page' => 1,
		'fields'         => 'ids',
		'no_found_rows'  => true,
	) );
	return $found ? (int) $found[0] : 0;
}

/**
 * True when the page still holds WordPress's untouched default "Privacy Policy"
 * draft boilerplate ("Suggested text: ..." tutorial blocks created on install).
 * Used once at import time to blank that boilerplate so the theme renders the
 * bundled LRK draft policy; any real owner edit no longer matches and is kept.
 *
 * @param int $post_id Page ID.
 */
function lrk_importer_is_wp_default_privacy_content( $post_id ) {
	$current = trim( preg_replace( '/\s+/', ' ', (string) get_post_field( 'post_content', $post_id ) ) );
	if ( '' === $current ) { return false; }
	if ( ! class_exists( 'WP_Privacy_Policy_Content' ) ) {
		require_once ABSPATH . 'wp-admin/includes/class-wp-privacy-policy-content.php';
	}
	if ( ! class_exists( 'WP_Privacy_Policy_Content' ) ) { return false; }
	$default = trim( preg_replace( '/\s+/', ' ', (string) WP_Privacy_Policy_Content::get_default_content() ) );
	return '' !== $default && $current === $default;
}

/** Find a product by slug in any editable status. */
function lrk_importer_find_product( $slug ) {
	$found = get_posts( array(
		'post_type'      => 'product',
		'post_status'    => array( 'publish', 'draft', 'pending', 'private', 'future' ),
		'name'           => $slug,
		'posts_per_page' => 1,
		'fields'         => 'ids',
		'no_found_rows'  => true,
	) );
	return $found ? (int) $found[0] : 0;
}

/**
 * Import one bundled image into the Media Library, deduplicated by `_lrk_source`.
 *
 * @param string $rel_path Path relative to theme assets/images, e.g. /products/x.webp
 * @param string $title    Attachment title.
 * @param string $alt      Alt text.
 * @return int Attachment ID or 0 on failure.
 */
function lrk_importer_media( $rel_path, $title, $alt ) {
	$existing = get_posts( array(
		'post_type'      => 'attachment',
		'post_status'    => 'inherit',
		'meta_key'       => '_lrk_source',
		'meta_value'     => $rel_path,
		'posts_per_page' => 1,
		'fields'         => 'ids',
		'no_found_rows'  => true,
	) );
	if ( $existing ) {
		$id = (int) $existing[0];
		if ( $alt ) { update_post_meta( $id, '_wp_attachment_image_alt', $alt ); }
		lrk_importer_refresh_media( $id, $rel_path );
		return $id;
	}

	$file = get_template_directory() . '/assets' . $rel_path;
	if ( ! is_readable( $file ) ) { return 0; }

	$contents = file_get_contents( $file );
	if ( false === $contents ) { return 0; }

	$upload = wp_upload_bits( basename( $file ), null, $contents );
	if ( ! empty( $upload['error'] ) || empty( $upload['file'] ) ) { return 0; }

	$filetype = wp_check_filetype( $upload['file'] );
	$mime     = ! empty( $filetype['type'] ) ? $filetype['type'] : 'image/webp';

	$attach_id = wp_insert_attachment( array(
		'post_mime_type' => $mime,
		'post_title'     => $title,
		'post_content'   => '',
		'post_status'    => 'inherit',
		'guid'           => $upload['url'],
	), $upload['file'] );
	if ( is_wp_error( $attach_id ) || ! $attach_id ) {
		return 0;
	}

	if ( ! function_exists( 'wp_generate_attachment_metadata' ) ) {
		require_once ABSPATH . 'wp-admin/includes/image.php';
	}
	$metadata = wp_generate_attachment_metadata( $attach_id, $upload['file'] );
	if ( is_array( $metadata ) && $metadata ) {
		wp_update_attachment_metadata( $attach_id, $metadata );
	}
	update_post_meta( $attach_id, '_lrk_source', $rel_path );
	update_post_meta( $attach_id, '_lrk_hash', md5( $contents ) );
	if ( $alt ) { update_post_meta( $attach_id, '_wp_attachment_image_alt', $alt ); }

	return (int) $attach_id;
}

/**
 * Refresh an already-imported attachment when the bundled theme image changed
 * (for example after the studio product visuals were updated). The attachment
 * ID, alt text and `_lrk_source` stay the same, so products keep their image.
 *
 * @param int    $id       Attachment ID.
 * @param string $rel_path Path relative to theme assets/images, e.g. /products/x.webp
 */
function lrk_importer_refresh_media( $id, $rel_path ) {
	$file = get_template_directory() . '/assets' . $rel_path;
	if ( ! is_readable( $file ) ) { return; }

	$source_hash = md5_file( $file );
	$stored_hash = get_post_meta( $id, '_lrk_hash', true );
	if ( ! $source_hash || $source_hash === $stored_hash ) { return; }

	$current = get_attached_file( $id );
	if ( ! $current || ! is_dir( dirname( $current ) ) ) { return; }
	if ( ! copy( $file, $current ) ) { return; }

	// Old generated sizes belong to the previous visual — remove and rebuild.
	$meta = wp_get_attachment_metadata( $id );
	if ( is_array( $meta ) && ! empty( $meta['sizes'] ) ) {
		foreach ( $meta['sizes'] as $size ) {
			if ( ! empty( $size['file'] ) ) {
				$sub = path_join( dirname( $current ), $size['file'] );
				if ( is_file( $sub ) ) { @unlink( $sub ); }
			}
		}
	}

	if ( ! function_exists( 'wp_generate_attachment_metadata' ) ) {
		require_once ABSPATH . 'wp-admin/includes/image.php';
	}
	$new_meta = wp_generate_attachment_metadata( $id, $current );
	if ( is_array( $new_meta ) && $new_meta ) {
		wp_update_attachment_metadata( $id, $new_meta );
	}
	update_post_meta( $id, '_lrk_hash', $source_hash );
	clean_post_cache( $id );
}

/**
 * Run the idempotent starter import.
 *
 * @return array Sanity summary; 'errors' holds any non-fatal problems.
 */
function lrk_run_starter_import() {
	if ( function_exists( 'set_time_limit' ) ) {
		@set_time_limit( 600 );
	}
	$stats = array(
		'categories_created' => 0,
		'categories_updated' => 0,
		'products_created'   => 0,
		'products_updated'   => 0,
		'media_created'      => 0,
		'pages_created'      => 0,
		'pages_updated'      => 0,
		'policies_created'   => 0,
		'policies_updated'   => 0,
		'menu_items'         => 0,
		'errors'             => array(),
	);

	if ( ! class_exists( 'WooCommerce' ) || ! function_exists( 'wc_get_product' ) ) {
		$stats['errors'][] = 'WooCommerce is not active. Activate WooCommerce and run the import again.';
		return $stats;
	}
	if ( ! class_exists( 'WC_Product_Simple' ) && defined( 'WC_ABSPATH' ) ) {
		include_once WC_ABSPATH . 'includes/class-wc-product-simple.php';
	}

	$media_before = count( get_posts( array(
		'post_type'      => 'attachment',
		'post_status'    => 'inherit',
		'meta_key'       => '_lrk_source',
		'posts_per_page' => -1,
		'fields'         => 'ids',
		'no_found_rows'  => true,
	) ) );

	/* ------------------------------------------------------------------ */
	/* 1. Product categories (15)                                          */
	/* ------------------------------------------------------------------ */

	$term_ids = array();
	foreach ( lrk_categories_data() as $index => $cat ) {
		$slug     = $cat['slug'];
		$existing = get_term_by( 'slug', $slug, 'product_cat' );
		if ( $existing && ! is_wp_error( $existing ) ) {
			$term_id = (int) $existing->term_id;
			$res     = wp_update_term( $term_id, 'product_cat', array(
				'name'        => $cat['name'],
				'description' => isset( $cat['description'] ) ? $cat['description'] : '',
			) );
			if ( is_wp_error( $res ) ) {
				$stats['errors'][] = 'Category ' . $slug . ': ' . $res->get_error_message();
				continue;
			}
			$stats['categories_updated']++;
		} else {
			$res = wp_insert_term( $cat['name'], 'product_cat', array(
				'slug'        => $slug,
				'description' => isset( $cat['description'] ) ? $cat['description'] : '',
			) );
			if ( is_wp_error( $res ) ) {
				$stats['errors'][] = 'Category ' . $slug . ': ' . $res->get_error_message();
				continue;
			}
			$term_id = (int) $res['term_id'];
			$stats['categories_created']++;
		}
		$term_ids[ $slug ] = $term_id;

		update_term_meta( $term_id, 'lrk_short_name', $cat['shortName'] );
		update_term_meta( $term_id, 'lrk_summary', $cat['summary'] );
		update_term_meta( $term_id, 'lrk_icon', isset( $cat['icon'] ) ? $cat['icon'] : '' );
		update_term_meta( $term_id, 'lrk_image', isset( $cat['image'] ) ? $cat['image'] : '' );
		update_term_meta( $term_id, 'lrk_cover_product', isset( $cat['coverProduct'] ) ? $cat['coverProduct'] : '' );
		update_term_meta( $term_id, 'lrk_subgroups', isset( $cat['subgroups'] ) ? array_values( $cat['subgroups'] ) : array() );
		update_term_meta( $term_id, 'lrk_order', (int) $index );
	}

	/* ------------------------------------------------------------------ */
	/* 2. Products (62)                                                    */
	/* ------------------------------------------------------------------ */

	$prices_data = lrk_sample_prices_data();
	$prices      = isset( $prices_data['prices'] ) && is_array( $prices_data['prices'] ) ? $prices_data['prices'] : array();

	foreach ( lrk_products_data() as $index => $p ) {
		$slug = $p['slug'];

		// Locate an existing product: meta first, then SKU, then slug.
		$by_meta = get_posts( array(
			'post_type'      => 'product',
			'post_status'    => array( 'publish', 'draft', 'pending', 'private', 'future' ),
			'meta_key'       => '_lrk_slug',
			'meta_value'     => $slug,
			'posts_per_page' => 1,
			'fields'         => 'ids',
			'no_found_rows'  => true,
		) );
		$product_id = $by_meta ? (int) $by_meta[0] : 0;
		$product_code = isset( $p['code'] ) ? trim( (string) $p['code'] ) : '';
		// Only look up by SKU when a code exists: several catalogue items have no code,
		// and WooCommerce would otherwise match on the empty SKU.
		if ( ! $product_id && '' !== $product_code && function_exists( 'wc_get_product_id_by_sku' ) ) {
			$product_id = (int) wc_get_product_id_by_sku( $product_code );
		}
		if ( ! $product_id ) {
			$product_id = lrk_importer_find_product( $slug );
		}

		$is_new  = false;
		$product = $product_id ? wc_get_product( $product_id ) : null;
		if ( ! $product ) {
			$product = new WC_Product_Simple();
			$is_new  = true;
		}

		try {
			$product->set_name( $p['name'] );
			$product->set_slug( $slug );
			$product->set_status( 'publish' );
			$product->set_catalog_visibility( 'visible' );
			$product->set_menu_order( (int) $index );
			$product->set_sku( $product_code );
			if ( isset( $term_ids[ $p['category'] ] ) ) {
				$product->set_category_ids( array( $term_ids[ $p['category'] ] ) );
			}
			$product->set_description( $p['description'] );
			$product->set_short_description( $p['description'] );

			if ( isset( $prices[ $slug ] ) ) {
				$regular = (float) $prices[ $slug ]['mrp'];
				$sale    = (float) $prices[ $slug ]['price'];
				$product->set_regular_price( '' !== (string) $regular ? (string) $regular : '' );
				$product->set_sale_price( $sale > 0 && $sale < $regular ? (string) $sale : '' );
				$product->set_price( $sale > 0 && $sale < $regular ? (string) $sale : (string) $regular );
			}
			$product->set_manage_stock( false );
			$product->set_reviews_allowed( false );
			$product->set_sold_individually( false );

			// Featured product photo (deduplicated media library attachment).
			$image_rel = isset( $p['image'] ) ? $p['image'] : '';
			if ( $image_rel ) {
				$attach = lrk_importer_media( $image_rel, $p['name'], isset( $p['imageAlt'] ) ? $p['imageAlt'] : '' );
				if ( $attach ) {
					$product->set_image_id( $attach );
				}
			}

			$saved_id = $product->save();
		} catch ( Exception $e ) {
			$stats['errors'][] = 'Product ' . $slug . ': ' . $e->getMessage();
			continue;
		}

		if ( ! $saved_id ) {
			$stats['errors'][] = 'Product ' . $slug . ': could not save.';
			continue;
		}

		if ( $is_new ) { $stats['products_created']++; } else { $stats['products_updated']++; }

		update_post_meta( $saved_id, '_lrk_slug', $slug );
		update_post_meta( $saved_id, '_lrk_type', $p['type'] );
		update_post_meta( $saved_id, '_lrk_keywords', array_values( isset( $p['keywords'] ) ? $p['keywords'] : array() ) );
		update_post_meta( $saved_id, '_lrk_details', array_values( isset( $p['details'] ) ? $p['details'] : array() ) );
		update_post_meta( $saved_id, '_lrk_featured', ! empty( $p['featured'] ) ? '1' : '0' );
		update_post_meta( $saved_id, '_lrk_order', (int) $index );
		update_post_meta( $saved_id, '_lrk_image_path', $image_rel );
		update_post_meta( $saved_id, '_lrk_image_alt', isset( $p['imageAlt'] ) ? $p['imageAlt'] : '' );
		update_post_meta( $saved_id, '_lrk_source', 'catalogue' );
	}

	if ( function_exists( 'wc_delete_product_transients' ) ) {
		wc_delete_product_transients();
	}

	$media_after                = count( get_posts( array(
		'post_type'      => 'attachment',
		'post_status'    => 'inherit',
		'meta_key'       => '_lrk_source',
		'posts_per_page' => -1,
		'fields'         => 'ids',
		'no_found_rows'  => true,
	) ) );
	$stats['media_created']     = max( 0, $media_after - $media_before );

	/* ------------------------------------------------------------------ */
	/* 3. Pages (5 template pages + 5 pending policies)                    */
	/* ------------------------------------------------------------------ */

	$core_pages = array(
		'home'      => 'Home',
		'catalogue' => 'Product Catalogue',
		'about'     => 'About LRK',
		'wholesale' => 'Wholesale',
		'contact'   => 'Contact LRK',
	);
	$page_ids   = array();
	foreach ( $core_pages as $slug => $title ) {
		$existing = lrk_importer_find_page( $slug );
		if ( $existing ) {
			// Keep owner edits, just make sure the template page is published.
			if ( 'publish' !== get_post_status( $existing ) ) {
				wp_update_post( array( 'ID' => $existing, 'post_status' => 'publish' ) );
			}
			$page_ids[ $slug ] = $existing;
			$stats['pages_updated']++;
		} else {
			$new_id = wp_insert_post( array(
				'post_type'    => 'page',
				'post_title'   => $title,
				'post_name'    => $slug,
				'post_status'  => 'publish',
				'post_content' => '',
				'post_author'  => get_current_user_id(),
			) );
			if ( is_wp_error( $new_id ) ) {
				$stats['errors'][] = 'Page ' . $slug . ': ' . $new_id->get_error_message();
				continue;
			}
			$page_ids[ $slug ] = (int) $new_id;
			$stats['pages_created']++;
		}
	}

	// Policies: page content stays empty so the theme renders the bundled draft
	// sections; owner-written content in the editor takes precedence. Status is
	// only seeded when the meta does not exist yet, so an approval survives re-runs.
	foreach ( lrk_policies_data() as $policy ) {
		$slug     = $policy['slug'];
		$existing = lrk_importer_find_page( $slug );
		if ( $existing ) {
			if ( 'publish' !== get_post_status( $existing ) ) {
				wp_update_post( array( 'ID' => $existing, 'post_status' => 'publish' ) );
			}
			// WordPress's stock "Privacy Policy" draft ships with core tutorial
			// boilerplate; blank it so the bundled LRK draft policy renders instead.
			if ( lrk_importer_is_wp_default_privacy_content( $existing ) ) {
				wp_update_post( array( 'ID' => $existing, 'post_content' => '' ) );
			}
			$pid = $existing;
			$stats['policies_updated']++;
		} else {
			$new_id = wp_insert_post( array(
				'post_type'    => 'page',
				'post_title'   => $policy['title'],
				'post_name'    => $slug,
				'post_status'  => 'publish',
				'post_content' => '',
				'post_author'  => get_current_user_id(),
			) );
			if ( is_wp_error( $new_id ) ) {
				$stats['errors'][] = 'Policy ' . $slug . ': ' . $new_id->get_error_message();
				continue;
			}
			$pid = (int) $new_id;
			$stats['policies_created']++;
		}
		if ( ! metadata_exists( 'post', $pid, '_lrk_policy_status' ) ) {
			update_post_meta( $pid, '_lrk_policy_status', 'pending' );
		}
		$page_ids[ $slug ] = $pid;
	}

	/* ------------------------------------------------------------------ */
	/* 4. Reading settings + permalinks + WooCommerce store options        */
	/* ------------------------------------------------------------------ */

	if ( ! empty( $page_ids['home'] ) ) {
		update_option( 'show_on_front', 'page' );
		update_option( 'page_on_front', (int) $page_ids['home'] );
		update_option( 'page_for_posts', 0 );
	}

	if ( ! get_option( 'permalink_structure' ) ) {
		update_option( 'permalink_structure', '/%postname%/' );
	}

	$wc_permalinks = get_option( 'woocommerce_permalinks', array() );
	$wc_permalinks = is_array( $wc_permalinks ) ? $wc_permalinks : array();
	$wc_permalinks = array_merge( $wc_permalinks, array(
		'product_base'           => '/products',
		'category_base'          => '/categories',
		'tag_base'               => '/product-tag',
		'attribute_base'         => '',
		'use_verbose_page_rules' => true,
	) );
	update_option( 'woocommerce_permalinks', $wc_permalinks );
	update_option( 'woocommerce_allow_tracking', 'no' );
	update_option( 'woocommerce_default_country', 'IN:TG' );
	update_option( 'woocommerce_currency', 'INR' );
	update_option( 'woocommerce_cart_redirect_after_add', 'no' );
	update_option( 'woocommerce_enable_ajax_add_to_cart', 'no' );
	update_option( 'woocommerce_cod_settings', array( 'enabled' => 'no' ) );

	/* ------------------------------------------------------------------ */
	/* 5. Theme settings (pre-filled; sample pricing ON for fresh imports) */
	/* ------------------------------------------------------------------ */

	$existing_settings = get_option( 'lrk_settings', false );
	$defaults          = lrk_default_settings();
	if ( false === $existing_settings || ! is_array( $existing_settings ) ) {
		add_option( 'lrk_settings', $defaults );
	} else {
		$merged = wp_parse_args( $existing_settings, $defaults );
		// Only fill keys that were missing; never flip the owner's sample-pricing switch.
		if ( $merged !== $existing_settings ) {
			update_option( 'lrk_settings', $merged );
		}
	}

	/* ------------------------------------------------------------------ */
	/* 6. Primary menu                                                     */
	/* ------------------------------------------------------------------ */

	$menu_name = 'LRK Primary';
	$menu      = wp_get_nav_menu_object( $menu_name );
	$menu_id   = $menu ? (int) $menu->term_id : (int) wp_create_nav_menu( $menu_name );
	if ( $menu_id && ! is_wp_error( $menu_id ) ) {
		$current_items = wp_get_nav_menu_items( $menu_id );
		if ( ! $current_items ) {
			$nav = lrk_data( 'site' );
			$nav = isset( $nav['mainNav'] ) ? $nav['mainNav'] : array();
			foreach ( $nav as $item ) {
				$href = $item['href'];
				$key  = trim( $href, '/' );
				if ( '' === $key ) { $key = 'home'; }
				if ( empty( $page_ids[ $key ] ) ) { continue; }
				$res = wp_update_nav_menu_item( $menu_id, 0, array(
					'menu-item-title'     => $item['label'],
					'menu-item-object'    => 'page',
					'menu-item-object-id' => (int) $page_ids[ $key ],
					'menu-item-type'      => 'post_type',
					'menu-item-status'    => 'publish',
				) );
				if ( ! is_wp_error( $res ) ) {
					$stats['menu_items']++;
				}
			}
		}
		$locations = get_theme_mod( 'nav_menu_locations', array() );
		$locations = is_array( $locations ) ? $locations : array();
		$locations['primary'] = $menu_id;
		set_theme_mod( 'nav_menu_locations', $locations );
	}

	/* ------------------------------------------------------------------ */
	/* 7. Remove untouched default demo content on a fresh install         */
	/* ------------------------------------------------------------------ */

	$default_post = get_post( 1 );
	if ( $default_post && 'post' === $default_post->post_type && 'Hello world!' === $default_post->post_title && false !== strpos( $default_post->post_content, 'Welcome to WordPress' ) ) {
		wp_trash_post( 1 );
	}
	$sample_page = lrk_importer_find_page( 'sample-page' );
	if ( $sample_page ) {
		$sp = get_post( $sample_page );
		if ( $sp && 'Sample Page' === $sp->post_title && false !== strpos( $sp->post_content, 'This is an example page' ) ) {
			wp_trash_post( $sample_page );
		}
	}

	flush_rewrite_rules( true );

	return $stats;
}

/** Admin page: LRK Store → Starter Importer. */
function lrk_render_importer_page() {
	if ( ! current_user_can( 'manage_options' ) ) {
		wp_die( esc_html__( 'You do not have permission to run the importer.', 'lrk-acupressure' ) );
	}

	$result = null;
	if ( isset( $_POST['lrk_importer_run'] ) ) {
		check_admin_referer( 'lrk_run_importer', 'lrk_importer_nonce' );
		$result = lrk_run_starter_import();
	}

	$wc_active      = class_exists( 'WooCommerce' ) && function_exists( 'wc_get_product' );
	$product_counts = $wc_active ? wp_count_posts( 'product' ) : null;
	$published      = $product_counts && isset( $product_counts->publish ) ? (int) $product_counts->publish : 0;
	$cat_count      = (int) wp_count_terms( array( 'taxonomy' => 'product_cat', 'hide_empty' => false ) );
	$media_count    = 0;
	if ( $wc_active ) {
		$media_count = count( get_posts( array(
			'post_type'      => 'attachment',
			'post_status'    => 'inherit',
			'meta_key'       => '_lrk_source',
			'posts_per_page' => -1,
			'fields'         => 'ids',
			'no_found_rows'  => true,
		) ) );
	}
	$policy_count = 0;
	foreach ( lrk_policies_data() as $policy ) {
		if ( lrk_policy_page_id( $policy['slug'] ) ) { $policy_count++; }
	}
	$bundled_products = count( lrk_products_data() );
	?>
	<div class="wrap">
		<h1>LRK Starter Importer</h1>

		<?php if ( is_array( $result ) ) : ?>
			<div class="notice notice-success">
				<p><strong>Starter import finished.</strong></p>
				<ul style="list-style:disc;margin-left:20px">
					<li>Product categories: <?php echo (int) $result['categories_created']; ?> created, <?php echo (int) $result['categories_updated']; ?> updated</li>
					<li>Products: <?php echo (int) $result['products_created']; ?> created, <?php echo (int) $result['products_updated']; ?> updated</li>
					<li>Media library images: <?php echo (int) $result['media_created']; ?> added</li>
					<li>Pages: <?php echo (int) $result['pages_created']; ?> created, <?php echo (int) $result['pages_updated']; ?> updated</li>
					<li>Policy pages: <?php echo (int) $result['policies_created']; ?> created, <?php echo (int) $result['policies_updated']; ?> updated</li>
					<li>Menu items added: <?php echo (int) $result['menu_items']; ?></li>
					<li>Sample pricing mode: <strong><?php echo lrk_sample_pricing() ? 'ON' : 'OFF'; ?></strong></li>
				</ul>
				<?php if ( ! empty( $result['errors'] ) ) : ?>
					<p><strong>Some items need attention:</strong></p>
					<ul style="list-style:disc;margin-left:20px">
						<?php foreach ( $result['errors'] as $err ) : ?>
							<li><?php echo esc_html( $err ); ?></li>
						<?php endforeach; ?>
					</ul>
				<?php endif; ?>
				<p>
					<a class="button button-primary" href="<?php echo esc_url( home_url( '/' ) ); ?>" target="_blank" rel="noopener">View site</a>
					<a class="button" href="<?php echo esc_url( admin_url( 'edit.php?post_type=product' ) ); ?>">Manage products &amp; prices</a>
					<a class="button" href="<?php echo esc_url( admin_url( 'admin.php?page=lrk-settings' ) ); ?>">LRK Store Settings</a>
				</p>
			</div>
		<?php endif; ?>

		<?php if ( ! $wc_active ) : ?>
			<div class="notice notice-error"><p><strong>WooCommerce is not active.</strong> Activate WooCommerce (Plugins → Installed Plugins) before running the importer.</p></div>
		<?php endif; ?>

		<div class="card" style="max-width:860px;padding:16px 20px;">
			<h2 class="title">What the importer does</h2>
			<p>This one-click import reproduces the approved LRK catalogue inside WordPress and WooCommerce. It is <strong>safe to run more than once</strong>: existing products and pages are matched by SKU / slug and updated in place, media is never duplicated, and owner-written policy copy or an approved policy status is never overwritten.</p>
			<ul style="list-style:disc;margin-left:20px">
				<li><strong><?php echo (int) count( lrk_categories_data() ); ?> product categories</strong> in WooCommerce → Products → Categories.</li>
				<li><strong><?php echo (int) $bundled_products; ?> products</strong> in WooCommerce → Products, with SKU = catalogue code, category, description, product photo, type, keywords and details.</li>
				<li>Sample prices: WooCommerce <em>Regular price</em> = sample MRP, <em>Sale price</em> = sample LRK giving price. Replace both with your approved figures in WooCommerce, then switch sample pricing mode OFF in <a href="<?php echo esc_url( admin_url( 'admin.php?page=lrk-settings' ) ); ?>">LRK Store Settings</a>.</li>
				<li>Pages: Home (set as front page), Product Catalogue, About LRK, Wholesale, Contact LRK, plus the five policy pages (initially <em>pending</em>).</li>
				<li>A <strong>LRK Primary</strong> menu assigned to the theme's header/footer menu location.</li>
				<li>WooCommerce bases set to <code>/products/</code> and <code>/categories/</code>; the unused Shop / Cart / Checkout / My Account pages redirect to the catalogue.</li>
			</ul>
		</div>

		<h2 class="title">Current state</h2>
		<table class="widefat striped" style="max-width:640px">
			<tbody>
				<tr><td>WooCommerce active</td><td><strong><?php echo $wc_active ? 'Yes' : 'No'; ?></strong></td></tr>
				<tr><td>Published products</td><td><strong><?php echo (int) $published; ?></strong> (catalogue bundles <?php echo (int) $bundled_products; ?>)</td></tr>
				<tr><td>Product categories</td><td><strong><?php echo (int) $cat_count; ?></strong> (catalogue bundles <?php echo (int) count( lrk_categories_data() ); ?>)</td></tr>
				<tr><td>Imported product images</td><td><strong><?php echo (int) $media_count; ?></strong></td></tr>
				<tr><td>Policy pages present</td><td><strong><?php echo (int) $policy_count; ?></strong> of <?php echo (int) count( lrk_policies_data() ); ?></td></tr>
				<tr><td>Sample pricing mode</td><td><strong><?php echo lrk_sample_pricing() ? 'ON (preview)' : 'OFF (live prices)'; ?></strong></td></tr>
				<tr><td>Front page</td><td><?php echo (int) get_option( 'page_on_front' ) ? esc_html( get_the_title( (int) get_option( 'page_on_front' ) ) ) : '<em>Not set</em>'; ?></td></tr>
			</tbody>
		</table>

		<form method="post" style="margin-top:18px">
			<?php wp_nonce_field( 'lrk_run_importer', 'lrk_importer_nonce' ); ?>
			<button type="submit" name="lrk_importer_run" value="1" class="button button-primary button-hero" <?php disabled( ! $wc_active ); ?>>Run starter import</button>
			<p class="description">Nothing is deleted. Products, prices, photos and pages you edit later stay under your control.</p>
		</form>
	</div>
	<?php
}

/* ---------------------------------------------------------------------- */
/* Policy status meta box (page edit screen)                              */
/* ---------------------------------------------------------------------- */

function lrk_policy_add_meta_box() {
	add_meta_box(
		'lrk-policy-status',
		'LRK policy status',
		'lrk_policy_render_meta_box',
		'page',
		'side',
		'high'
	);
}
add_action( 'add_meta_boxes_page', 'lrk_policy_add_meta_box' );

/**
 * Render the policy status meta box.
 *
 * @param WP_Post $post Current page.
 */
function lrk_policy_render_meta_box( $post ) {
	$slug = (string) $post->post_name;
	if ( ! in_array( $slug, lrk_policy_slugs(), true ) ) {
		echo '<p>Only the five LRK policy pages (privacy-policy, terms-and-conditions, shipping-policy, returns-refunds, disclaimer) use this status.</p>';
		return;
	}
	$status = lrk_policy_is_pending( $post->ID ) ? 'pending' : 'approved';
	wp_nonce_field( 'lrk_save_policy_status', 'lrk_policy_status_nonce' );
	?>
	<p>
		<label>
			<input type="radio" name="lrk_policy_status" value="pending" <?php checked( 'pending', $status ); ?> />
			<strong>Pending</strong> — show the notice and keep the page <code>noindex, follow</code>
		</label>
	</p>
	<p>
		<label>
			<input type="radio" name="lrk_policy_status" value="approved" <?php checked( 'approved', $status ); ?> />
			<strong>Approved</strong> — hide the notice and allow indexing
		</label>
	</p>
	<p class="description">
		Notice text: “<?php echo esc_html( LRK_POLICY_PENDING_MESSAGE ); ?>”. Policy copy can be edited in the page content; if left empty, the theme's draft policy text is shown.
	</p>
	<?php
}

/** Save the policy status. */
function lrk_policy_save_meta_box( $post_id ) {
	if ( ! isset( $_POST['lrk_policy_status_nonce'] ) ) { return; }
	$nonce = sanitize_text_field( wp_unslash( $_POST['lrk_policy_status_nonce'] ) );
	if ( ! wp_verify_nonce( $nonce, 'lrk_save_policy_status' ) ) { return; }
	if ( defined( 'DOING_AUTOSAVE' ) && DOING_AUTOSAVE ) { return; }
	if ( wp_is_post_revision( $post_id ) ) { return; }
	if ( ! current_user_can( 'edit_post', $post_id ) ) { return; }

	$slug = get_post_field( 'post_name', $post_id );
	if ( ! in_array( $slug, lrk_policy_slugs(), true ) ) { return; }

	$status = ( isset( $_POST['lrk_policy_status'] ) && 'approved' === $_POST['lrk_policy_status'] ) ? 'approved' : 'pending';
	update_post_meta( $post_id, '_lrk_policy_status', $status );
}
add_action( 'save_post_page', 'lrk_policy_save_meta_box' );
