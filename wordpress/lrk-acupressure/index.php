<?php
/**
 * Fallback template for archives and any other WordPress route without a
 * dedicated template. The public site is structured around the catalogue and
 * the static pages, so this keeps a clean, branded listing.
 */
if ( ! defined( 'ABSPATH' ) ) { exit; }
get_header();

lrk_main_open();

$lrk_archive_title = is_archive() ? get_the_archive_title() : ( is_search() ? sprintf( 'Search results for “%s”', get_search_query() ) : 'Latest from LRK' );
echo lrk_page_hero( // phpcs:ignore WordPress.Security.EscapeOutput
	'LRK Acupressure Healthcare Systems',
	esc_html( wp_strip_all_tags( $lrk_archive_title ) ),
	'',
	array( array( 'name' => wp_strip_all_tags( $lrk_archive_title ), 'href' => '' ) )
);
?>
<section class="section bg-paper">
	<div class="container-lrk">
		<?php if ( have_posts() ) : ?>
			<div class="grid gap-6 md:grid-cols-2">
				<?php while ( have_posts() ) : the_post(); ?>
					<article class="rounded-[1.5rem] border border-line bg-card p-6 shadow-card">
						<h2 class="font-display text-[1.15rem] font-bold text-forest-900"><a href="<?php the_permalink(); ?>" class="hover:text-emerald-700"><?php the_title(); ?></a></h2>
						<div class="mt-2.5 text-[0.9rem] leading-relaxed text-ink-600"><?php the_excerpt(); ?></div>
					</article>
				<?php endwhile; ?>
			</div>
			<?php the_posts_pagination( array( 'mid_size' => 1 ) ); ?>
		<?php else : ?>
			<p class="text-[0.95rem] text-ink-600">Nothing found here. Browse the product catalogue or contact our team for help.</p>
		<?php endif; ?>
		<div class="mt-8 flex flex-wrap gap-3">
			<a href="<?php echo esc_url( lrk_page_url( 'catalogue' ) ); ?>" class="btn btn-primary btn-lg">Browse the product catalogue<?php echo lrk_icon( 'arrow-right', 'h-4 w-4' ); ?></a>
			<a href="<?php echo esc_url( home_url( '/' ) ); ?>" class="btn btn-outline-dark btn-lg">Back to home</a>
		</div>
	</div>
</section>
<?php
lrk_main_close();
get_footer();
