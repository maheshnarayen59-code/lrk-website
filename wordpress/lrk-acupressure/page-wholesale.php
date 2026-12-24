<?php
/**
 * Wholesale & professional buyers page (page slug: wholesale).
 * Static sections are lifted from the approved build; the enquiry form is
 * rendered by lrk_wholesale_form_card() so validation/hand-off stay in sync
 * with assets/js/lrk.js.
 */
if ( ! defined( 'ABSPATH' ) ) { exit; }
get_header();
lrk_main_open();

lrk_the_lifted( 'wholesale-a' );
echo lrk_wholesale_form_card(); // phpcs:ignore WordPress.Security.EscapeOutput
lrk_the_lifted( 'wholesale-b' );

lrk_main_close();
get_footer();
