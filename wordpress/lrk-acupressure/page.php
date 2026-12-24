<?php
/**
 * Generic page template: pages the owner creates in WordPress that do not have
 * a dedicated template. Uses the standard hero + editor content.
 */
if ( ! defined( 'ABSPATH' ) ) { exit; }
get_header();

while ( have_posts() ) :
	the_post();
	$lrk_title = get_the_title();

	lrk_main_open();

	echo lrk_page_hero( // phpcs:ignore WordPress.Security.EscapeOutput
		'LRK Acupressure Healthcare Systems',
		esc_html( $lrk_title ),
		'',
		array( array( 'name' => $lrk_title, 'href' => get_permalink() ) )
	);
	?>
	<section class="section bg-paper">
		<div class="container-lrk">
			<div class="prose-lrk max-w-3xl">
				<?php the_content(); ?>
			</div>
			<div class="mt-12 max-w-3xl rounded-[1.5rem] border border-line bg-card p-6 shadow-card sm:p-7">
				<p class="eyebrow eyebrow-plain text-[0.64rem]">Need help?</p>
				<h2 class="mt-2.5 font-display text-[1.3rem] font-bold tracking-[-0.02em] text-forest-900">Talk to our team directly.</h2>
				<p class="mt-2.5 max-w-xl text-[0.9rem] leading-relaxed text-ink-600">Message us on WhatsApp or call during store hours (<?php echo esc_html( lrk_setting( 'hours_display' ) ); ?>) and we will help you find what you need.</p>
				<div class="mt-5 flex flex-wrap gap-2.5">
					<?php echo lrk_wa_button( lrk_wa_general(), 'Ask on WhatsApp', 'whatsapp', 'sm' ); // phpcs:ignore WordPress.Security.EscapeOutput ?>
					<a href="<?php echo esc_url( lrk_page_url( 'catalogue' ) ); ?>" class="btn btn-outline-dark btn-sm">Browse the catalogue<?php echo lrk_icon( 'arrow-right', 'h-4 w-4' ); ?></a>
				</div>
			</div>
		</div>
	</section>
	<?php
	lrk_main_close();
endwhile;

get_footer();
