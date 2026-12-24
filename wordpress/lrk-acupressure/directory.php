<?php
/**
 * "All Products" directory shown at /products/ (mirrors src/app/products/page.tsx):
 * every product grouped under its category, with jump links. The interactive
 * search/filter/sort experience lives at /catalogue/.
 */
if ( ! defined( 'ABSPATH' ) ) { exit; }
get_header();

$lrk_catalogue = lrk_page_url( 'catalogue' );
$lrk_dir_url   = home_url( '/products/' );
$lrk_products  = lrk_all_products_ctx();
$lrk_total     = count( $lrk_products );

$lrk_groups = array();
foreach ( lrk_categories_data() as $lrk_cat ) {
	$lrk_groups[ $lrk_cat['slug'] ] = array( 'category' => $lrk_cat, 'items' => array() );
}
$lrk_orphans = array();
foreach ( $lrk_products as $lrk_p ) {
	if ( isset( $lrk_groups[ $lrk_p['category'] ] ) ) {
		$lrk_groups[ $lrk_p['category'] ]['items'][] = $lrk_p;
	} else {
		$lrk_orphans[] = $lrk_p;
	}
}
$lrk_filled = array();
$lrk_empty  = array();
foreach ( $lrk_groups as $lrk_g ) {
	if ( ! empty( $lrk_g['items'] ) ) { $lrk_filled[] = $lrk_g; } else { $lrk_empty[] = $lrk_g['category']; }
}

lrk_main_open();

echo lrk_page_hero( // phpcs:ignore WordPress.Security.EscapeOutput
	'Product directory',
	'Every product, <span class="serif-accent text-gold-300">arranged by category.</span>',
	'A complete, scannable directory of the ' . $lrk_total . ' products currently listed online. For search, filters and sorting, open the interactive catalogue.',
	array(
		array( 'name' => 'Product Catalogue', 'href' => $lrk_catalogue ),
		array( 'name' => 'All Products', 'href' => $lrk_dir_url ),
	),
	'<a href="' . esc_url( $lrk_catalogue ) . '" class="btn btn-gold">Open the filterable catalogue' . lrk_icon( 'arrow-right', 'h-4 w-4' ) . '</a>'
	. lrk_wa_button( lrk_wa_general(), 'Ask on WhatsApp', 'outline-light' )
);
?>
<div class="border-b border-line bg-ivory-50">
	<div class="container-lrk py-5">
		<p class="font-display text-[0.66rem] font-extrabold uppercase tracking-[0.2em] text-gold-700">Jump to a category</p>
		<nav aria-label="Product categories" class="mt-3 flex flex-wrap gap-2">
			<?php foreach ( $lrk_filled as $lrk_g ) : ?>
				<a href="#<?php echo esc_attr( $lrk_g['category']['slug'] ); ?>" class="inline-flex min-h-9 items-center gap-1.5 rounded-full border border-line bg-card px-3.5 py-1.5 text-[0.8rem] font-medium text-ink-700 transition-colors hover:border-emerald-700 hover:bg-sage-50 hover:text-forest-900">
					<?php echo esc_html( $lrk_g['category']['shortName'] ); ?>
					<span class="text-[0.68rem] font-semibold text-ink-400"><?php echo esc_html( (string) count( $lrk_g['items'] ) ); ?></span>
				</a>
			<?php endforeach; ?>
			<?php foreach ( $lrk_empty as $lrk_cat ) : ?>
				<a href="#<?php echo esc_attr( $lrk_cat['slug'] ); ?>" class="inline-flex min-h-9 items-center gap-1.5 rounded-full border border-dashed border-gold-500/60 bg-gold-100/50 px-3.5 py-1.5 text-[0.8rem] font-medium text-gold-700 transition-colors hover:border-gold-500 hover:bg-gold-100">
					<?php echo esc_html( $lrk_cat['shortName'] ); ?>
					<span class="text-[0.66rem] font-semibold uppercase tracking-[0.08em]">Enquiry</span>
				</a>
			<?php endforeach; ?>
		</nav>
	</div>
</div>

<div class="bg-paper">
	<?php $lrk_gi = 0; ?>
	<?php foreach ( $lrk_filled as $lrk_g ) : $lrk_cat = $lrk_g['category']; $lrk_count = count( $lrk_g['items'] ); ?>
		<section id="<?php echo esc_attr( $lrk_cat['slug'] ); ?>" class="<?php echo 0 === $lrk_gi ? 'pb-6 pt-14 sm:pt-16' : 'border-t border-line/70 py-14 sm:py-16'; ?> scroll-mt-24" aria-labelledby="heading-<?php echo esc_attr( $lrk_cat['slug'] ); ?>">
			<div class="container-lrk">
				<div class="flex flex-col gap-5 md:flex-row md:items-end md:justify-between">
					<div class="max-w-2xl">
						<p class="eyebrow eyebrow-plain text-[0.64rem]"><?php echo esc_html( sprintf( '%02d', $lrk_gi + 1 ) . ' · ' . $lrk_count . ' ' . ( 1 === $lrk_count ? 'product' : 'products' ) ); ?></p>
						<h2 id="heading-<?php echo esc_attr( $lrk_cat['slug'] ); ?>" class="title-md mt-2 text-forest-900"><?php echo esc_html( $lrk_cat['name'] ); ?></h2>
						<p class="mt-2.5 text-[0.92rem] leading-relaxed text-ink-600"><?php echo esc_html( $lrk_cat['summary'] ); ?></p>
					</div>
					<div class="flex flex-wrap items-center gap-2.5">
						<a href="<?php echo esc_url( lrk_category_url( $lrk_cat['slug'] ) ); ?>" class="btn btn-outline-dark btn-sm">Category page<?php echo lrk_icon( 'arrow-up-right', 'h-3.5 w-3.5' ); ?></a>
						<?php echo lrk_wa_button( lrk_wa_category( $lrk_cat['name'] ), 'Ask about ' . $lrk_cat['shortName'], 'whatsapp', 'sm' ); // phpcs:ignore WordPress.Security.EscapeOutput ?>
					</div>
				</div>
				<div class="mt-8 grid grid-cols-1 gap-4 min-[460px]:grid-cols-2 sm:gap-5 lg:grid-cols-3 xl:grid-cols-4">
					<?php foreach ( $lrk_g['items'] as $lrk_p ) : ?>
						<?php echo lrk_product_card( $lrk_p ); // phpcs:ignore WordPress.Security.EscapeOutput ?>
					<?php endforeach; ?>
				</div>
			</div>
		</section>
		<?php $lrk_gi++; ?>
	<?php endforeach; ?>

	<?php if ( ! empty( $lrk_empty ) ) : ?>
		<section class="border-t border-line/70 py-14 sm:py-16" aria-labelledby="heading-range-on-enquiry">
			<div class="container-lrk">
				<p class="eyebrow eyebrow-plain text-[0.64rem]">Available on enquiry</p>
				<h2 id="heading-range-on-enquiry" class="title-md mt-2 text-forest-900">More ranges, confirmed on enquiry</h2>
				<p class="mt-2.5 max-w-2xl text-[0.92rem] leading-relaxed text-ink-600">These catalogue headings are part of the LRK range, but their individual products and photography are not listed online yet. Contact us with what you need and our team will confirm the available models.</p>
				<div class="mt-8 grid gap-5 md:grid-cols-2">
					<?php foreach ( $lrk_empty as $lrk_cat ) : ?>
						<?php echo lrk_category_card( $lrk_cat, null, 0, null ); // phpcs:ignore WordPress.Security.EscapeOutput ?>
					<?php endforeach; ?>
				</div>
				<p class="mt-8 text-[0.86rem] text-ink-500">Prefer to search or filter by type? <a href="<?php echo esc_url( $lrk_catalogue ); ?>" class="font-semibold text-emerald-800 underline decoration-gold-400 decoration-2 underline-offset-4 hover:text-forest-900">Open the interactive catalogue</a>.</p>
			</div>
		</section>
	<?php endif; ?>
</div>

<div class="bg-paper pb-20 pt-4 lg:pb-24">
	<?php
	echo lrk_cta_band( // phpcs:ignore WordPress.Security.EscapeOutput
		'Can’t find it here?',
		'We stock a wider range than we can <span class="serif-accent text-gold-300">show online.</span>',
		'Send us the product name, brand or catalogue code you are looking for. Our team will check the store and confirm price and availability.',
		lrk_wa_button( lrk_wa_general(), 'Ask on WhatsApp', 'gold', 'lg' )
		. '<a href="' . esc_url( lrk_page_url( 'contact' ) ) . '" class="btn btn-outline-light btn-lg">Send an enquiry' . lrk_icon( 'arrow-right', 'h-4 w-4' ) . '</a>'
	);
	?>
</div>
<?php
lrk_main_close();

lrk_print_jsonld( lrk_itemlist_jsonld( $lrk_products, 'All LRK Products', $lrk_dir_url ) );
lrk_print_jsonld( lrk_breadcrumb_jsonld( array(
	array( 'name' => 'Product Catalogue', 'href' => $lrk_catalogue ),
	array( 'name' => 'All Products', 'href' => $lrk_dir_url ),
) ) );
get_footer();
