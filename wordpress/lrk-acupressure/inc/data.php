<?php
/**
 * Read-only catalogue metadata bundled with the theme (exported from the approved
 * Next.js catalogue: product order, category descriptions, policy copy, FAQs).
 */
if ( ! defined( 'ABSPATH' ) ) { exit; }

function lrk_data( $name ) {
	static $cache = array();
	if ( ! isset( $cache[ $name ] ) ) {
		$file = get_template_directory() . '/data/' . sanitize_file_name( $name ) . '.json';
		$json = is_readable( $file ) ? file_get_contents( $file ) : '';
		$data = json_decode( $json, true );
		$cache[ $name ] = is_array( $data ) ? $data : array();
	}
	return $cache[ $name ];
}

function lrk_categories_data() {
	return lrk_data( 'categories' );
}

function lrk_category_data( $slug ) {
	foreach ( lrk_data( 'categories' ) as $cat ) {
		if ( $cat['slug'] === $slug ) { return $cat; }
	}
	return null;
}

/**
 * Alt text for a category's bundled cover image.
 *
 * A category can ship a custom cover (for example the Acupuncture Instruments
 * display banner) with its own `imageAlt`; otherwise the cover is a product
 * photograph, or a placeholder when no photo is available yet.
 *
 * @param array  $cat   Category data.
 * @param string $style 'card' or 'hero'.
 * @return string
 */
function lrk_category_image_alt( $cat, $style = 'card' ) {
	if ( ! empty( $cat['imageAlt'] ) ) {
		return $cat['imageAlt'];
	}
	if ( ! empty( $cat['coverProduct'] ) ) {
		return 'hero' === $style
			? $cat['name'] . ' product photograph from the LRK catalogue'
			: $cat['name'] . ' — ' . $cat['summary'];
	}
	return $cat['name'] . ': product image to be added';
}

function lrk_products_data() {
	return lrk_data( 'products' );
}

function lrk_product_data( $slug ) {
	foreach ( lrk_data( 'products' ) as $p ) {
		if ( $p['slug'] === $slug ) { return $p; }
	}
	return null;
}

function lrk_policies_data() {
	return lrk_data( 'policies' );
}

function lrk_policy_data( $slug ) {
	foreach ( lrk_data( 'policies' ) as $p ) {
		if ( $p['slug'] === $slug ) { return $p; }
	}
	return null;
}

function lrk_faqs( $which = 'home' ) {
	$data = lrk_data( 'faqs' );
	return isset( $data[ $which ] ) ? $data[ $which ] : array();
}

function lrk_sample_prices_data() {
	return lrk_data( 'prices' );
}
