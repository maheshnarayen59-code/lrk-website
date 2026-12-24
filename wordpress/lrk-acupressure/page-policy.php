<?php
/**
 * Policy pages (privacy-policy, terms-and-conditions, shipping-policy,
 * returns-refunds, disclaimer). Mirrors src/app/[slug]/page.tsx.
 *
 * Pending policies (page meta `_lrk_policy_status` !== 'approved') show the
 * "Policy information will be updated before online checkout." notice and are
 * forced to noindex, follow (see inc/seo.php). Once the owner approves a
 * policy, the notice disappears and the page becomes indexable.
 */
if ( ! defined( 'ABSPATH' ) ) { exit; }
get_header();

$lrk_post_id = get_queried_object_id();
$lrk_slug    = get_post_field( 'post_name', $lrk_post_id );
$lrk_policy  = lrk_policy_data( $lrk_slug );
$lrk_pending = lrk_policy_is_pending( $lrk_post_id );
$lrk_all_pol = lrk_policies_data();
$lrk_primary = lrk_primary_phone();
$lrk_contact = lrk_page_url( 'contact' );

/* Owner-written page content takes precedence over the bundled draft sections. */
$lrk_custom  = trim( (string) get_post_field( 'post_content', $lrk_post_id ) );
$lrk_custom  = '' !== $lrk_custom ? $lrk_custom : '';
$lrk_has_lay = (bool) strip_shortcodes( $lrk_custom ) || '' !== $lrk_custom;

$lrk_title = $lrk_policy ? $lrk_policy['title'] : get_the_title( $lrk_post_id );
$lrk_short = $lrk_policy ? $lrk_policy['shortTitle'] : $lrk_title;
$lrk_sum   = $lrk_policy ? lrk_apply_settings_tokens( $lrk_policy['summary'] ) : '';

$lrk_pills = '';
if ( $lrk_pending ) {
	$lrk_pills = '<span class="glass-pill">Pending owner approval</span><span class="glass-pill">Noindex until approved</span>';
}

lrk_main_open();

echo lrk_page_hero( // phpcs:ignore WordPress.Security.EscapeOutput
	'Policies &amp; disclosures',
	esc_html( $lrk_title ),
	esc_html( $lrk_sum ),
	array( array( 'name' => $lrk_title, 'href' => get_permalink( $lrk_post_id ) ) ),
	$lrk_pills
);
?>
<section class="section bg-paper">
	<div class="container-lrk">
		<div class="grid gap-10 lg:grid-cols-12 lg:gap-12">
			<div class="lg:col-span-8">
				<?php if ( $lrk_pending ) : ?>
					<div role="note" aria-label="Pending policy notice" class="relative overflow-hidden rounded-[1.5rem] border border-gold-400/60 bg-gradient-to-br from-gold-100/80 via-ivory-50 to-ivory-50 p-5 shadow-card sm:p-6">
						<div aria-hidden="true" class="absolute inset-y-0 left-0 w-1 bg-gradient-to-b from-emerald-800 via-gold-400 to-emerald-800"></div>
						<div class="flex items-start gap-4">
							<span class="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-emerald-800 text-gold-300"><?php echo lrk_icon( 'file-clock', 'h-[1.15rem] w-[1.15rem]' ); ?></span>
							<div class="min-w-0">
								<p class="inline-flex items-center gap-1.5 rounded-full border border-gold-500/40 bg-ivory-50/80 px-2.5 py-1 font-display text-[0.6rem] font-extrabold uppercase tracking-[0.16em] text-gold-700"><?php echo lrk_icon( 'shield-alert', 'h-3 w-3' ); ?>Pending owner approval</p>
								<h2 class="mt-3 font-display text-[1.12rem] font-bold leading-snug tracking-[-0.015em] text-forest-900 sm:text-[1.2rem]"><?php echo esc_html( LRK_POLICY_PENDING_MESSAGE ); ?></h2>
								<p class="mt-2 max-w-2xl text-[0.88rem] leading-relaxed text-ink-700"><?php echo esc_html( lrk_apply_settings_tokens( $lrk_policy ? $lrk_policy['statusNote'] : '' ) ); ?></p>
							</div>
						</div>
					</div>
				<?php endif; ?>

				<div class="prose-lrk mt-10 max-w-none">
					<?php if ( $lrk_has_lay ) : ?>
						<?php the_content(); ?>
					<?php elseif ( $lrk_policy ) : ?>
						<?php foreach ( $lrk_policy['sections'] as $lrk_sec ) : ?>
							<section class="mt-10 first:mt-0">
								<h2 class="title-md text-forest-900"><?php echo esc_html( lrk_apply_settings_tokens( $lrk_sec['heading'] ) ); ?></h2>
								<?php if ( ! empty( $lrk_sec['paragraphs'] ) ) : ?>
									<?php foreach ( $lrk_sec['paragraphs'] as $lrk_para ) : ?>
										<p class="mt-4 text-[0.95rem] leading-[1.85] text-ink-700"><?php echo esc_html( lrk_apply_settings_tokens( $lrk_para ) ); ?></p>
									<?php endforeach; ?>
								<?php endif; ?>
								<?php if ( ! empty( $lrk_sec['bullets'] ) ) : ?>
									<ul class="mt-5 space-y-3.5">
										<?php foreach ( $lrk_sec['bullets'] as $lrk_bullet ) : ?>
											<li class="flex items-start gap-3">
												<span class="mt-1 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-sage-100 text-emerald-800"><?php echo lrk_icon( 'check', 'h-3 w-3' ); ?></span>
												<span class="text-[0.95rem] leading-[1.8] text-ink-700"><?php echo esc_html( lrk_apply_settings_tokens( $lrk_bullet ) ); ?></span>
											</li>
										<?php endforeach; ?>
									</ul>
								<?php endif; ?>
							</section>
						<?php endforeach; ?>
					<?php else : ?>
						<?php the_content(); ?>
					<?php endif; ?>
				</div>

				<div class="mt-12 rounded-[1.5rem] border border-line bg-card p-6 shadow-card sm:p-7">
					<p class="eyebrow eyebrow-plain text-[0.64rem]">Questions about this policy?</p>
					<h2 class="mt-2.5 font-display text-[1.3rem] font-bold tracking-[-0.02em] text-forest-900">Talk to our team directly.</h2>
					<p class="mt-2.5 max-w-xl text-[0.9rem] leading-relaxed text-ink-600"><?php echo $lrk_pending ? 'Until the approved policy is published, our team can explain how your enquiry or purchase is handled. ' : 'Our team can explain how your enquiry or purchase is handled. '; ?>Reach us on WhatsApp, by phone during store hours (<?php echo esc_html( lrk_setting( 'hours_display' ) ); ?>), or by email.</p>
					<div class="mt-5 flex flex-wrap gap-2.5">
						<?php echo lrk_wa_button( lrk_wa_general(), 'Ask on WhatsApp', 'whatsapp', 'sm' ); // phpcs:ignore WordPress.Security.EscapeOutput ?>
						<a href="<?php echo esc_url( lrk_tel_href( $lrk_primary['tel'] ) ); ?>" class="btn btn-outline-dark btn-sm"><?php echo lrk_icon( 'phone', 'h-4 w-4 text-gold-700' ); ?><?php echo esc_html( $lrk_primary['label'] ); ?></a>
						<a href="<?php echo esc_url( lrk_mailto( $lrk_title . ' — enquiry' ) ); ?>" class="btn btn-outline-dark btn-sm"><?php echo lrk_icon( 'mail', 'h-4 w-4 text-gold-700' ); ?>Email us</a>
					</div>
				</div>
			</div>

			<aside class="lg:col-span-4" aria-label="Policies">
				<div class="space-y-5 lg:sticky lg:top-28">
					<div class="rounded-[1.5rem] border border-line bg-card p-5 shadow-card">
						<h2 class="font-display text-[0.68rem] font-extrabold uppercase tracking-[0.2em] text-gold-700">All policies</h2>
						<ul class="mt-4 space-y-1.5">
							<li>
								<span aria-current="page" class="flex items-center justify-between gap-2 rounded-xl bg-emerald-800 px-3.5 py-2.5 font-display text-[0.84rem] font-bold text-ivory-50">
									<?php echo esc_html( $lrk_short ); ?>
									<span class="rounded-full bg-white/10 px-2 py-0.5 text-[0.6rem] font-extrabold uppercase tracking-[0.12em] text-gold-200">You are here</span>
								</span>
							</li>
							<?php foreach ( $lrk_all_pol as $lrk_item ) : ?>
								<?php if ( $lrk_item['slug'] === $lrk_slug ) { continue; } ?>
								<li>
									<a class="group flex items-center justify-between gap-2 rounded-xl px-3.5 py-2.5 text-[0.86rem] font-medium text-ink-700 transition-colors hover:bg-ivory-200/80 hover:text-forest-900" href="<?php echo esc_url( lrk_page_url( $lrk_item['slug'] ) ); ?>">
										<?php echo esc_html( $lrk_item['shortTitle'] ); ?>
										<span class="flex items-center gap-1 text-[0.6rem] font-semibold uppercase tracking-[0.1em] text-gold-700"><?php echo lrk_policy_pending_by_slug( $lrk_item['slug'] ) ? 'Pending' : ''; ?><?php echo lrk_icon( 'arrow-up-right', 'h-3 w-3 text-ink-400 transition-colors group-hover:text-gold-600' ); ?></span>
									</a>
								</li>
							<?php endforeach; ?>
						</ul>
					</div>

					<div class="rounded-[1.5rem] border border-gold-400/45 bg-gold-100/45 p-5 text-[0.84rem] leading-relaxed text-ink-600">
						<p class="font-display text-[0.68rem] font-extrabold uppercase tracking-[0.18em] text-gold-700">Please note</p>
						<p class="mt-2">Online checkout is not live on this website yet, and Cash on Delivery is not available. No payment is collected through this website.</p>
					</div>
				</div>
			</aside>
		</div>
	</div>
</section>
<?php
lrk_main_close();

lrk_print_jsonld( array(
	'@context'    => 'https://schema.org',
	'@type'       => 'WebPage',
	'name'        => $lrk_title,
	'description' => $lrk_sum,
	'url'         => get_permalink( $lrk_post_id ),
	'inLanguage'  => 'en-IN',
	'isPartOf'    => array( '@id' => home_url( '/#website' ) ),
) );
get_footer();
