<?php
/**
 * Product catalogue page (page slug: catalogue).
 * Hero + sample-pricing notice + filter explorer. The explorer is rendered
 * server-side with every product and progressively enhanced by lrk.js
 * (URL-synced ?q=&category=&type=&sort=, mirrors CatalogueExplorer.tsx).
 */
if ( ! defined( 'ABSPATH' ) ) { exit; }
get_header();

$lrk_products   = lrk_all_products_ctx();
$lrk_cats       = lrk_categories_data();
$lrk_total      = count( $lrk_products );
$lrk_cat_total  = count( $lrk_cats );
$lrk_catalogue  = lrk_page_url( 'catalogue' );
$lrk_sample     = lrk_sample_pricing();

$lrk_counts = array();
$lrk_types  = array();
foreach ( $lrk_products as $lrk_p ) {
	$lrk_counts[ $lrk_p['category'] ] = isset( $lrk_counts[ $lrk_p['category'] ] ) ? $lrk_counts[ $lrk_p['category'] ] + 1 : 1;
	$lrk_types[ $lrk_p['type'] ] = true;
}
$lrk_type_options = array_keys( $lrk_types );
sort( $lrk_type_options, SORT_NATURAL | SORT_FLAG_CASE );

$lrk_sorts = array(
	'featured'  => 'Featured first',
	'name-asc'  => 'Name: A to Z',
	'name-desc' => 'Name: Z to A',
	'category'  => 'Category',
	'code'      => 'Catalogue code',
);

$lrk_hero_desc = $lrk_sample
	? 'Search by product name, catalogue code or keyword, then filter by category and type. Preview sample MRP and giving prices are shown on every listing — final prices are confirmed by our team before launch.'
	: 'Search by product name, catalogue code or keyword, then filter by category and type. Every listing shows its MRP and LRK giving price — availability and bulk pricing are confirmed personally by our team.';

lrk_main_open();

echo lrk_page_hero( // phpcs:ignore WordPress.Security.EscapeOutput
	'Product catalogue',
	'The complete LRK <span class="serif-accent text-gold-300">product catalogue.</span>',
	$lrk_hero_desc,
	array( array( 'name' => 'Product Catalogue', 'href' => $lrk_catalogue ) ),
	'<span class="glass-pill">' . esc_html( $lrk_total . ' products' ) . '</span>'
	. '<span class="glass-pill">' . esc_html( $lrk_cat_total . ' categories' ) . '</span>'
	. '<span class="glass-pill">Single piece &amp; bulk</span>'
	. '<span class="glass-pill">' . ( $lrk_sample ? 'Sample prices shown' : 'MRP &amp; discount shown' ) . '</span>'
);
?>
<section class="section bg-paper pt-10 sm:pt-12 lg:pt-14">
	<div class="container-lrk">
		<div class="mb-8 flex flex-col gap-4 rounded-[1.5rem] border border-gold-400/50 bg-gold-100/45 px-5 py-4 sm:flex-row sm:items-center sm:justify-between sm:px-6">
			<div class="flex items-start gap-3">
				<span class="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-forest-900 font-display text-[0.8rem] font-extrabold text-gold-300">₹</span>
				<?php if ( $lrk_sample ) : ?>
					<p class="max-w-3xl text-[0.88rem] leading-relaxed text-ink-700"><strong class="font-display font-bold text-forest-900">Preview pricing: sample MRP and discount figures.</strong> The crossed-out MRP and highlighted giving price on each listing are placeholders used to preview the price layout. Final prices will be updated before launch. Confirm current price, availability and bulk pricing with our team — online checkout is not live yet.</p>
				<?php else : ?>
					<p class="max-w-3xl text-[0.88rem] leading-relaxed text-ink-700"><strong class="font-display font-bold text-forest-900">MRP and LRK giving price on every listing.</strong> The struck-through figure is the actual MRP; the highlighted price is LRK’s current giving price. Bulk or quantity pricing is confirmed on enquiry. Online checkout is not live yet — no payment is collected here.</p>
				<?php endif; ?>
			</div>
		</div>

		<div data-lrk-explorer class="grid gap-8 lg:grid-cols-[17rem_minmax(0,1fr)] lg:gap-10">
			<aside class="hidden lg:block" aria-label="Catalogue filters">
				<div class="sticky top-28 max-h-[calc(100vh-8.5rem)] overflow-y-auto rounded-[1.5rem] border border-line bg-card p-5 shadow-card">
					<div class="flex items-center justify-between gap-2">
						<h2 class="flex items-center gap-2 font-display text-[0.72rem] font-extrabold uppercase tracking-[0.2em] text-gold-700"><?php echo lrk_icon( 'sliders-horizontal', 'h-3.5 w-3.5' ); ?>Filter by category</h2>
					</div>
					<div class="mt-4 space-y-1" data-lrk-cat-list>
						<button type="button" data-lrk-cat="all" aria-pressed="true" class="flex w-full items-center justify-between gap-2 rounded-xl px-3 py-2.5 text-left font-display text-[0.84rem] font-bold transition-colors bg-emerald-800 text-ivory-50">
							<span class="flex items-center gap-2"><?php echo lrk_icon( 'layout-grid', 'h-3.5 w-3.5 shrink-0' ); ?>All products</span>
							<span class="rounded-full px-2 py-0.5 text-[0.66rem] font-semibold tabular-nums bg-white/10 text-gold-200"><?php echo esc_html( (string) $lrk_total ); ?></span>
						</button>
						<?php foreach ( $lrk_cats as $lrk_cat ) : ?>
							<button type="button" data-lrk-cat="<?php echo esc_attr( $lrk_cat['slug'] ); ?>" aria-pressed="false" class="flex w-full items-center justify-between gap-2 rounded-xl px-3 py-2.5 text-left text-[0.84rem] leading-snug transition-colors font-medium text-ink-700 hover:bg-ivory-200/80 hover:text-forest-900">
								<span><?php echo esc_html( $lrk_cat['name'] ); ?></span>
								<span class="shrink-0 rounded-full px-2 py-0.5 text-[0.66rem] font-semibold tabular-nums bg-ivory-200/90 text-ink-500"><?php echo esc_html( (string) ( isset( $lrk_counts[ $lrk_cat['slug'] ] ) ? $lrk_counts[ $lrk_cat['slug'] ] : 0 ) ); ?></span>
							</button>
						<?php endforeach; ?>
					</div>

					<div class="mt-5 rounded-2xl border border-gold-400/40 bg-gold-100/50 p-4">
						<p class="font-display text-[0.68rem] font-extrabold uppercase tracking-[0.18em] text-gold-700">Can’t find an item?</p>
						<p class="mt-1.5 text-[0.82rem] leading-relaxed text-ink-600">We stock a wider range than we can show online. Send us the item name and we’ll check for you.</p>
						<?php echo lrk_wa_button( lrk_wa_general(), 'Ask on WhatsApp', 'whatsapp', 'sm', 'mt-3.5 w-full' ); // phpcs:ignore WordPress.Security.EscapeOutput ?>
					</div>
				</div>
			</aside>

			<div class="min-w-0">
				<div class="lg:hidden">
					<p class="font-display text-[0.68rem] font-extrabold uppercase tracking-[0.2em] text-gold-700">Browse categories</p>
					<div class="hide-scrollbar -mx-5 mt-3 flex gap-2 overflow-x-auto px-5 pb-1 sm:-mx-8 sm:px-8" data-lrk-chip-list>
						<button type="button" data-lrk-cat="all" aria-pressed="true" class="inline-flex min-h-10 shrink-0 items-center gap-1.5 rounded-full border px-4 py-2 font-display text-[0.8rem] font-bold transition-colors border-emerald-800 bg-emerald-800 text-ivory-50">All <span class="text-[0.68rem] font-semibold opacity-70">(<?php echo esc_html( (string) $lrk_total ); ?>)</span></button>
						<?php foreach ( $lrk_cats as $lrk_cat ) : ?>
							<button type="button" data-lrk-cat="<?php echo esc_attr( $lrk_cat['slug'] ); ?>" aria-pressed="false" class="inline-flex min-h-10 shrink-0 items-center gap-1.5 rounded-full border px-4 py-2 font-display text-[0.8rem] font-bold transition-colors border-line bg-card text-ink-700"><?php echo esc_html( $lrk_cat['shortName'] ); ?> <span class="text-[0.68rem] font-semibold opacity-70">(<?php echo esc_html( (string) ( isset( $lrk_counts[ $lrk_cat['slug'] ] ) ? $lrk_counts[ $lrk_cat['slug'] ] : 0 ) ); ?>)</span></button>
						<?php endforeach; ?>
					</div>
				</div>

				<div class="mt-6 rounded-[1.5rem] border border-line bg-card p-4 shadow-card sm:p-5 lg:mt-0">
					<div class="grid gap-3 md:grid-cols-12 md:items-end">
						<div class="md:col-span-6">
							<label for="catalogue-search" class="field-label"><span>Search the catalogue</span></label>
							<div class="relative">
								<?php echo lrk_icon( 'search', 'pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-gold-600' ); ?>
								<input id="catalogue-search" data-lrk-search-field type="search" placeholder="Product name, code or keyword (e.g. mat, 484, Sujok)" autocomplete="off" spellcheck="false" class="field-input pl-10 pr-10 [&::-webkit-search-cancel-button]:hidden" aria-controls="catalogue-results"/>
								<button type="button" data-lrk-clear-query hidden aria-label="Clear search text" class="absolute right-2 top-1/2 flex h-8 w-8 -translate-y-1/2 items-center justify-center rounded-full text-ink-500 transition-colors hover:bg-ivory-200 hover:text-forest-900"><?php echo lrk_icon( 'x', 'h-4 w-4' ); ?></button>
							</div>
						</div>
						<div class="md:col-span-3">
							<label for="catalogue-type" class="field-label"><span>Product type</span></label>
							<select id="catalogue-type" data-lrk-type class="field-input">
								<option value="all">All types</option>
								<?php foreach ( $lrk_type_options as $lrk_type ) : ?>
									<option value="<?php echo esc_attr( $lrk_type ); ?>"><?php echo esc_html( $lrk_type ); ?></option>
								<?php endforeach; ?>
							</select>
						</div>
						<div class="md:col-span-3">
							<label for="catalogue-sort" class="field-label"><span>Sort by</span></label>
							<select id="catalogue-sort" data-lrk-sort class="field-input">
								<?php foreach ( $lrk_sorts as $lrk_val => $lrk_label ) : ?>
									<option value="<?php echo esc_attr( $lrk_val ); ?>"><?php echo esc_html( $lrk_label ); ?></option>
								<?php endforeach; ?>
							</select>
						</div>
					</div>
				</div>

				<div class="mt-6 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
					<p data-lrk-summary class="text-[0.86rem] text-ink-600" aria-live="polite" role="status">Showing <strong class="font-display font-bold text-forest-900"><?php echo esc_html( (string) $lrk_total ); ?></strong> of <?php echo esc_html( (string) $lrk_total ); ?> products</p>
					<button type="button" data-lrk-clear-all hidden class="inline-flex w-fit items-center gap-1.5 rounded-full border border-line bg-ivory-50 px-3.5 py-1.5 font-display text-[0.74rem] font-bold text-forest-900 transition-colors hover:border-gold-400 hover:bg-white"><?php echo lrk_icon( 'rotate-ccw', 'h-3.5 w-3.5' ); ?>Clear all filters</button>
				</div>

				<div data-lrk-active-chips class="mt-3 flex flex-wrap items-center gap-2" aria-label="Active filters" hidden></div>

				<div id="catalogue-results" data-lrk-results class="mt-6">
					<div class="grid grid-cols-1 gap-4 min-[460px]:grid-cols-2 sm:gap-5 xl:grid-cols-3">
						<?php foreach ( $lrk_products as $lrk_p ) : ?>
							<?php echo lrk_product_card( $lrk_p ); // phpcs:ignore WordPress.Security.EscapeOutput ?>
						<?php endforeach; ?>
					</div>
				</div>

				<p class="mt-8 text-center text-[0.8rem] leading-relaxed text-ink-500" data-lrk-results-note>
					<?php if ( $lrk_sample ) : ?>
						Sample MRP and giving prices are shown on every product for preview. Final prices, availability and delivery details are confirmed by our team on enquiry.
					<?php else : ?>
						Every product shows its <strong class="font-semibold text-ink-700">MRP and LRK giving price</strong>. Availability, bulk pricing and delivery details are confirmed by our team on enquiry.
					<?php endif; ?>
				</p>
			</div>
		</div>
	</div>
</section>
<?php
lrk_main_close();

lrk_print_jsonld( lrk_itemlist_jsonld( $lrk_products, 'LRK Product Catalogue', $lrk_catalogue ) );
get_footer();
