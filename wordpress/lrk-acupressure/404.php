<?php
/**
 * 404 — "Page not found". Lifted approved layout.
 */
if ( ! defined( 'ABSPATH' ) ) { exit; }
get_header();
lrk_main_open();
lrk_the_lifted( 'notfound-main' );
lrk_main_close();
get_footer();
