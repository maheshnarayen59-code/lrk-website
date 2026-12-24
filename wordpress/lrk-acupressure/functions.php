<?php
/**
 * LRK Acupressure Healthcare Systems — WordPress theme bootstrap.
 *
 * The theme keeps the site's information architecture:
 *   - WooCommerce holds the product catalogue (62 products, 15 product_cat terms).
 *   - Static page bodies (home, about, wholesale, contact, 404) come from the
 *     approved Next.js build and are enhanced with live WooCommerce data.
 *   - LRK Store → Store Settings holds all contact details and the sample
 *     pricing switch.
 *
 * @package LRK
 */

if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

$lrk_theme_dir = get_template_directory();

require_once $lrk_theme_dir . '/inc/data.php';
require_once $lrk_theme_dir . '/inc/settings.php';
require_once $lrk_theme_dir . '/inc/policies.php';
require_once $lrk_theme_dir . '/inc/helpers.php';
require_once $lrk_theme_dir . '/inc/icons.php';
require_once $lrk_theme_dir . '/inc/template-tags.php';
require_once $lrk_theme_dir . '/inc/forms.php';
require_once $lrk_theme_dir . '/inc/setup.php';
require_once $lrk_theme_dir . '/inc/seo.php';
require_once $lrk_theme_dir . '/inc/importer.php';

/**
 * Read a lifted static HTML fragment bundled in /template-parts/lifted/.
 * Store details (phone, email, address, hours, Instagram) are passed through
 * the LRK Store Settings tokens so edits in the admin flow through everywhere.
 *
 * @param string $name File name without extension.
 * @return string
 */
function lrk_lifted( $name ) {
	static $cache = array();
	if ( ! isset( $cache[ $name ] ) ) {
		$file = get_template_directory() . '/template-parts/lifted/' . sanitize_file_name( $name ) . '.html';
		$html = is_readable( $file ) ? file_get_contents( $file ) : '';
		$cache[ $name ] = lrk_apply_settings_tokens( $html );
	}
	return $cache[ $name ];
}

/**
 * Echo a lifted fragment, replacing the bundled theme image prefix with the
 * active theme URI (works even when WordPress lives in a sub-directory).
 */
function lrk_the_lifted( $name, $extra_replace = array() ) {
	$html = lrk_lifted( $name );
	$html = str_replace( 'src="/images/', 'src="' . esc_url( get_template_directory_uri() . '/assets/images/' ), $html );
	if ( $extra_replace ) {
		$html = strtr( $html, $extra_replace );
	}
	echo $html; // phpcs:ignore WordPress.Security.EscapeOutput -- Trusted bundled template markup.
}

/** Convert bundled images in any static markup to theme asset URLs. */
function lrk_fix_asset_urls( $html ) {
	return str_replace( 'src="/images/', 'src="' . esc_url( get_template_directory_uri() . '/assets/images/' ), $html );
}

/** Open the shared <main> landmark. */
function lrk_main_open() {
	echo '<main id="main-content" tabindex="-1" class="outline-none">';
}

/** Close the shared <main> landmark. */
function lrk_main_close() {
	echo '</main>';
}
