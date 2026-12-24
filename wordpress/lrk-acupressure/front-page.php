<?php
/**
 * Front page: hero, key facts, categories grid, featured products, who we serve,
 * how to order, visit store, FAQ and CTA band. Static sections are lifted from
 * the approved build; catalogue-driven blocks come from live WooCommerce data.
 */
if ( ! defined( 'ABSPATH' ) ) { exit; }
get_header();

$lrk_products = lrk_all_products_ctx();
$lrk_total    = count( $lrk_products );

// Per-category count and lowest sample price.
$lrk_counts = array();
$lrk_lowest = array();
foreach ( $lrk_products as $lrk_p ) {
	$lrk_slug = $lrk_p['category'];
	if ( ! isset( $lrk_counts[ $lrk_slug ] ) ) { $lrk_counts[ $lrk_slug ] = 0; }
	$lrk_counts[ $lrk_slug ]++;
	if ( $lrk_p['price'] ) {
		$lrk_val = (float) $lrk_p['price']['price'];
		if ( ! isset( $lrk_lowest[ $lrk_slug ] ) || $lrk_val < $lrk_lowest[ $lrk_slug ] ) {
			$lrk_lowest[ $lrk_slug ] = $lrk_val;
		}
	}
}

lrk_main_open();

lrk_the_lifted( 'home-a' );

foreach ( lrk_categories_data() as $lrk_i => $lrk_cat ) {
	$lrk_slug = $lrk_cat['slug'];
	echo lrk_category_card( // phpcs:ignore WordPress.Security.EscapeOutput
		$lrk_cat,
		$lrk_i,
		isset( $lrk_counts[ $lrk_slug ] ) ? $lrk_counts[ $lrk_slug ] : 0,
		isset( $lrk_lowest[ $lrk_slug ] ) ? $lrk_lowest[ $lrk_slug ] : null
	);
}

lrk_the_lifted( 'home-b', array( '{{TOTAL}}' => (string) $lrk_total ) );

foreach ( lrk_featured_products_ctx( 8 ) as $lrk_p ) {
	echo lrk_product_card( $lrk_p ); // phpcs:ignore WordPress.Security.EscapeOutput
}

lrk_the_lifted( 'home-c' );

echo lrk_faq_accordion( lrk_faqs( 'home' ), 'home-faq' ); // phpcs:ignore WordPress.Security.EscapeOutput

lrk_the_lifted( 'home-d' );

lrk_main_close();
get_footer();
