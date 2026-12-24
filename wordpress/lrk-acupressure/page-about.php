<?php
/**
 * About LRK page (page slug: about). Lifted approved layout; store details flow
 * from LRK Store Settings through lrk_apply_settings_tokens().
 */
if ( ! defined( 'ABSPATH' ) ) { exit; }
get_header();
lrk_main_open();
lrk_the_lifted( 'about-main' );
lrk_main_close();
get_footer();
