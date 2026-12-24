<?php
/**
 * Theme setup: assets, menus, permalinks and WordPress/WooCommerce tidy-ups.
 */
if ( ! defined( 'ABSPATH' ) ) { exit; }

function lrk_theme_setup() {
	add_theme_support( 'title-tag' );
	add_theme_support( 'post-thumbnails' );
	add_theme_support( 'html5', array( 'search-form', 'gallery', 'caption', 'style', 'script' ) );
	add_theme_support( 'woocommerce' );
	register_nav_menus( array(
		'primary' => 'Primary menu (header and footer)',
	) );
}
add_action( 'after_setup_theme', 'lrk_theme_setup' );

/** Front-end assets. Compiled catalogue CSS + self-hosted fonts live in assets/. */
function lrk_enqueue_assets() {
	$ver = wp_get_theme()->get( 'Version' );
	wp_enqueue_style( 'lrk-css', get_template_directory_uri() . '/assets/css/lrk.css', array(), $ver );
	wp_enqueue_style( 'lrk-style', get_stylesheet_uri(), array( 'lrk-css' ), $ver );
	wp_enqueue_style( 'lrk-showcase', get_template_directory_uri() . '/assets/css/lrk-showcase.css', array( 'lrk-style' ), $ver );

	wp_enqueue_script( 'lrk-js', get_template_directory_uri() . '/assets/js/lrk.js', array(), $ver, true );
	wp_enqueue_script( 'lrk-showcase-js', get_template_directory_uri() . '/assets/js/lrk-showcase.js', array(), $ver, true );
	$config = lrk_frontend_config();
	wp_add_inline_script( 'lrk-js', 'window.LRK = ' . wp_json_encode( $config ) . ';', 'before' );
}
add_action( 'wp_enqueue_scripts', 'lrk_enqueue_assets' );

/** Drop WordPress / WooCommerce front-end styles the custom templates do not use. */
function lrk_clean_head() {
	remove_action( 'wp_head', 'print_emoji_detection_script', 7 );
	remove_action( 'wp_print_styles', 'print_emoji_styles' );
	remove_action( 'wp_head', 'wp_generator' );
	remove_action( 'wp_head', 'wlwmanifest_link' );
	remove_action( 'wp_head', 'rsd_link' );
	remove_action( 'wp_head', 'wp_shortlink_wp_head' );
}
add_action( 'init', 'lrk_clean_head' );

/**
 * The site is a catalogue with WhatsApp enquiry hand-off — it never renders a
 * cart, checkout or add-to-cart button. Drop WordPress/WooCommerce front-end
 * styles and scripts so pages stay light and no store scripts/trackers load.
 */
function lrk_dequeue_core_assets() {
	foreach ( array(
		'wp-block-library',
		'wp-block-library-theme',
		'classic-theme-styles',
		'global-styles',
		'wc-blocks-style',
		'woocommerce-general',
		'woocommerce-layout',
		'woocommerce-smallscreen',
		'wc-blocks-vendors-style',
	) as $handle ) {
		wp_dequeue_style( $handle );
	}
	foreach ( array(
		'jquery',
		'jquery-core',
		'jquery-migrate',
		'jquery-blockui',
		'js-cookie',
		'woocommerce',
		'wc-add-to-cart',
		'wc-add-to-cart-variation',
		'wc-cart-fragments',
		'wc-single-product',
		'sourcebuster-js',
		'wc-order-attribution',
		'prettyPhoto',
		'flexslider',
		'photoswipe',
		'photoswipe-ui-default',
		'wc-password-strength-meter',
	) as $handle ) {
		wp_dequeue_script( $handle );
	}
}
add_action( 'wp_enqueue_scripts', 'lrk_dequeue_core_assets', 100 );
add_filter( 'woocommerce_enqueue_styles', '__return_empty_array' );
add_action( 'wp_footer', function () {
	// Safety net for anything WooCommerce enqueues after wp_enqueue_scripts.
	foreach ( array( 'wc-cart-fragments', 'wc-add-to-cart', 'wc-order-attribution', 'sourcebuster-js', 'woocommerce', 'jquery-blockui' ) as $handle ) {
		wp_dequeue_script( $handle );
	}
}, 1 );

/** Remove core favicon output; the theme prints the LRK icons. */
remove_action( 'wp_head', 'wp_site_icon', 99 );
function lrk_favicon_links() {
	$base = get_template_directory_uri() . '/assets/images/';
	echo '<link rel="icon" href="' . esc_url( $base . 'favicon.ico' ) . '" sizes="any">' . "\n";
	echo '<link rel="icon" type="image/png" href="' . esc_url( $base . 'favicon-32x32.png' ) . '" sizes="32x32">' . "\n";
	echo '<link rel="apple-touch-icon" href="' . esc_url( $base . 'apple-touch-icon.png' ) . '">' . "\n";
	echo '<meta name="theme-color" content="#071f19">' . "\n";
	echo '<meta name="color-scheme" content="light">' . "\n";
}
add_action( 'wp_head', 'lrk_favicon_links', 2 );

/** Clean front-end admin bar (keeps sticky header measurements simple). */
add_filter( 'show_admin_bar', '__return_false' );

/** Header/footer nav items: WP menu assigned to "primary" or the default five links. */
function lrk_nav_items() {
	static $items = null;
	if ( null !== $items ) { return $items; }
	$items = array();
	$locations = get_nav_menu_locations();
	if ( ! empty( $locations['primary'] ) ) {
		$menu_items = wp_get_nav_menu_items( $locations['primary'] );
		if ( $menu_items ) {
			foreach ( $menu_items as $mi ) {
				if ( (int) $mi->menu_item_parent !== 0 ) { continue; }
				$items[] = array(
					'label' => $mi->title,
					'href'  => $mi->url,
					'path'  => (string) wp_parse_url( $mi->url, PHP_URL_PATH ),
				);
			}
		}
	}
	if ( ! $items ) {
		foreach ( lrk_data( 'site' )['mainNav'] as $nav ) {
			$items[] = array( 'label' => $nav['label'], 'href' => $nav['href'], 'path' => $nav['href'] );
		}
	}
	return $items;
}

/** Request path relative to the site root, e.g. /products/x/ */
function lrk_current_path() {
	$uri = isset( $_SERVER['REQUEST_URI'] ) ? wp_unslash( $_SERVER['REQUEST_URI'] ) : '/';
	$path = (string) wp_parse_url( $uri, PHP_URL_PATH );
	$home = (string) wp_parse_url( home_url( '/' ), PHP_URL_PATH );
	if ( $home && '/' !== $home && 0 === strpos( $path, $home ) ) {
		$path = substr( $path, strlen( rtrim( $home, '/' ) ) );
	}
	if ( '' === $path ) { $path = '/'; }
	return $path;
}

/** Active state for a nav path (mirrors isNavActive in Header.tsx). */
function lrk_nav_active( $path ) {
	$current = lrk_current_path();
	if ( '/' === $path ) { return '/' === $current; }
	if ( '/catalogue/' === $path && ( 0 === strpos( $current, '/products/' ) || 0 === strpos( $current, '/categories/' ) || 'product' === get_post_type() || is_tax( 'product_cat' ) ) ) {
		return true;
	}
	return 0 === strpos( $current, $path );
}

/** One-time setup when the theme is activated. */
function lrk_after_switch_theme() {
	// Registers the product / product_cat rewrites before flushing.
	flush_rewrite_rules();

	// Seed settings with confirmed defaults (sample pricing ON).
	if ( false === get_option( 'lrk_settings', false ) ) {
		add_option( 'lrk_settings', lrk_default_settings() );
	}

	// Pretty permalinks + WooCommerce bases (/products/, /categories/).
	if ( ! get_option( 'permalink_structure' ) ) {
		update_option( 'permalink_structure', '/%postname%/' );
	}
	$wc_permalinks = get_option( 'woocommerce_permalinks', array() );
	$wc_permalinks = is_array( $wc_permalinks ) ? $wc_permalinks : array();
	$wc_permalinks = array_merge( $wc_permalinks, array(
		'product_base'         => '/products',
		'category_base'        => '/categories',
		'tag_base'             => '/product-tag',
		'attribute_base'       => '',
		'use_verbose_page_rules' => true,
	) );
	update_option( 'woocommerce_permalinks', $wc_permalinks );
	update_option( 'woocommerce_allow_tracking', 'no' );
	update_option( 'woocommerce_default_country', 'IN:TG' );
	update_option( 'woocommerce_currency', 'INR' );
	update_option( 'woocommerce_cart_redirect_after_add', 'no' );
	update_option( 'woocommerce_enable_ajax_add_to_cart', 'no' );
	update_option( 'woocommerce_cod_settings', array( 'enabled' => 'no' ) );
	flush_rewrite_rules();
}
add_action( 'after_switch_theme', 'lrk_after_switch_theme' );

/** Make sure the WooCommerce permalink bases are applied even if saved earlier with defaults. */
function lrk_ensure_woo_bases() {
	$wc = get_option( 'woocommerce_permalinks', array() );
	if ( ! is_array( $wc ) || ( isset( $wc['product_base'] ) && '/products' === $wc['product_base'] && isset( $wc['category_base'] ) && '/categories' === $wc['category_base'] ) ) {
		return;
	}
	if ( ! is_array( $wc ) ) { $wc = array(); }
	$wc['product_base']  = '/products';
	$wc['category_base'] = '/categories';
	$wc['tag_base']      = '/product-tag';
	update_option( 'woocommerce_permalinks', $wc );
}
add_action( 'init', 'lrk_ensure_woo_bases', 99 );

/** Resolve theme templates for WooCommerce product + product_cat even if WooCommerce filters try to override. */
function lrk_force_product_templates( $template ) {
	if ( is_singular( 'product' ) ) {
		$own = locate_template( 'single-product.php' );
		if ( $own ) { return $own; }
	}
	if ( is_tax( 'product_cat' ) ) {
		$own = locate_template( 'taxonomy-product_cat.php' );
		if ( $own ) { return $own; }
	}
	return $template;
}
add_filter( 'template_include', 'lrk_force_product_templates', 99 );

/** Policy pages (privacy-policy, terms-and-conditions, …) share page-policy.php. */
function lrk_policy_page_template( $template ) {
	if ( is_page() ) {
		$slug = get_post_field( 'post_name', get_queried_object_id() );
		if ( in_array( $slug, lrk_policy_slugs(), true ) ) {
			$own = locate_template( 'page-policy.php' );
			if ( $own ) { return $own; }
		}
	}
	return $template;
}
add_filter( 'page_template', 'lrk_policy_page_template' );

/**
 * Route guards:
 *  - /products/ (exact, no product slug) shows the all-products directory.
 *  - WooCommerce shop / cart / checkout / my-account pages redirect to the
 *    catalogue: this site is a catalogue + WhatsApp enquiry site, not a checkout.
 */
function lrk_route_guards() {
	if ( is_admin() || wp_doing_ajax() || ( defined( 'REST_REQUEST' ) && REST_REQUEST ) ) { return; }

	$path = lrk_current_path();
	if ( '/products' === untrailingslashit( $path ) ) {
		global $wp_query;
		$dir = locate_template( 'directory.php' );
		if ( $dir ) {
			$wp_query->is_404  = false;
			$wp_query->is_home = false;
			status_header( 200 );
			nocache_headers();
			include $dir;
			exit;
		}
	}

	// /shop/ (WooCommerce's shop page) resolves as the product post-type archive,
	// not as a page, so it needs its own redirect to the catalogue.
	if ( function_exists( 'is_shop' ) && ( is_shop() || is_post_type_archive( 'product' ) ) && ! is_tax() && ! is_search() ) {
		wp_safe_redirect( lrk_page_url( 'catalogue' ), 302 );
		exit;
	}

	if ( function_exists( 'wc_get_page_id' ) && is_page() ) {
		$current = (int) get_queried_object_id();
		foreach ( array( 'shop', 'cart', 'checkout', 'myaccount' ) as $wc_page ) {
			$wc_id = (int) wc_get_page_id( $wc_page );
			if ( $wc_id > 0 && $wc_id === $current ) {
				wp_safe_redirect( lrk_page_url( 'catalogue' ), 302 );
				exit;
			}
		}
	}
}
add_action( 'template_redirect', 'lrk_route_guards', 1 );

/** Keep visitors on the custom pages: disable WooCommerce cart/checkout redirects and no add-to-cart on archives. */
add_filter( 'woocommerce_add_to_cart_redirect', '__return_false' );

/** Body classes. */
function lrk_body_classes( $classes ) {
	$classes[] = 'lrk-theme';
	if ( lrk_sample_pricing() ) { $classes[] = 'lrk-sample-pricing'; }
	return $classes;
}
add_filter( 'body_class', 'lrk_body_classes' );

/** Excerpt length tweaks not needed; theme controls descriptions directly. */
