<?php
/**
 * Contact page (page slug: contact). Static sections are lifted from the
 * approved build; the enquiry form is rendered by lrk_enquiry_form_card().
 * Optional ?subject= (valid subject key) and ?message= (max 1500 chars)
 * pre-fill the form, mirroring ContactEnquiryForm.tsx.
 */
if ( ! defined( 'ABSPATH' ) ) { exit; }
get_header();

$lrk_subjects = lrk_enquiry_subjects();
$lrk_subject  = 'general';
$lrk_message  = '';

// phpcs:disable WordPress.Security.NonceVerification.Recommended -- read-only prefill of a public form.
if ( isset( $_GET['subject'] ) && is_string( $_GET['subject'] ) ) {
	$lrk_req_subject = sanitize_key( wp_unslash( $_GET['subject'] ) );
	if ( isset( $lrk_subjects[ $lrk_req_subject ] ) ) {
		$lrk_subject = $lrk_req_subject;
	}
}
if ( isset( $_GET['message'] ) && is_string( $_GET['message'] ) ) {
	$lrk_message = mb_substr( sanitize_textarea_field( wp_unslash( $_GET['message'] ) ), 0, 1500 );
}
// phpcs:enable

lrk_main_open();

lrk_the_lifted( 'contact-a' );

echo lrk_enquiry_form_card( array( // phpcs:ignore WordPress.Security.EscapeOutput
	'form_id'         => 'contact-enquiry',
	'default_subject' => $lrk_subject,
	'initial_message' => $lrk_message,
	'title'           => 'Send us an enquiry',
	'description'     => 'Not sure who to ask? Fill this in and our team will get back to you about products, pricing, an online order within Hyderabad or a store visit. Fields marked * are required.',
	'eyebrow'         => 'Enquiry form',
) );

lrk_the_lifted( 'contact-b' );

lrk_main_close();
get_footer();
