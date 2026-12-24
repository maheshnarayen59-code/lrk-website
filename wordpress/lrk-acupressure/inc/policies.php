<?php
/**
 * Pending policy helpers.
 *
 * Every policy page carries page meta `_lrk_policy_status`:
 *   - `pending`  (default when missing): notice shown, page forced noindex, follow.
 *   - `approved`: notice hidden, page indexable again.
 *
 * The five bundled policies are being finalised by the owner. The status is
 * managed from the page's edit screen (see inc/importer.php / page meta box).
 */
if ( ! defined( 'ABSPATH' ) ) { exit; }

const LRK_POLICY_PENDING_MESSAGE = 'Policy information will be updated before online checkout.';

/** Slugs of the five bundled policy pages. */
function lrk_policy_slugs() {
	return array( 'privacy-policy', 'terms-and-conditions', 'shipping-policy', 'returns-refunds', 'disclaimer' );
}

/** True when the given post ID (or current post) is one of the policy pages. */
function lrk_is_policy_page( $post_id = null ) {
	$post_id = $post_id ? (int) $post_id : (int) get_queried_object_id();
	if ( ! $post_id ) { return false; }
	$post = get_post( $post_id );
	if ( ! $post ) { return false; }
	return in_array( $post->post_name, lrk_policy_slugs(), true );
}

/** Policy status: 'approved' or 'pending' (anything else counts as pending). */
function lrk_policy_status( $post_id = null ) {
	$post_id = $post_id ? (int) $post_id : (int) get_queried_object_id();
	$status  = get_post_meta( $post_id, '_lrk_policy_status', true );
	return ( 'approved' === $status ) ? 'approved' : 'pending';
}

/** True while the policy still awaits owner approval (noindex + notice). */
function lrk_policy_is_pending( $post_id = null ) {
	return 'pending' === lrk_policy_status( $post_id );
}

/** Find a policy page ID by slug (falls back to bundled data when not yet imported). */
function lrk_policy_page_id( $slug ) {
	$page = get_page_by_path( $slug );
	return $page ? (int) $page->ID : 0;
}

/**
 * Status of a policy by slug: 'pending' when the page does not exist yet too.
 */
function lrk_policy_pending_by_slug( $slug ) {
	$id = lrk_policy_page_id( $slug );
	if ( ! $id ) { return true; }
	return lrk_policy_is_pending( $id );
}

/** True while at least one of the five policy pages is still pending owner approval. */
function lrk_any_policy_pending() {
	foreach ( lrk_policy_slugs() as $slug ) {
		if ( lrk_policy_pending_by_slug( $slug ) ) {
			return true;
		}
	}
	return false;
}
