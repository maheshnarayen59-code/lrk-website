<?php
/**
 * Product category archive (/categories/{slug}/) for the product_cat taxonomy.
 * Mirrors src/app/categories/[slug]/page.tsx.
 */
if ( ! defined( 'ABSPATH' ) ) { exit; }

$lrk_term = get_queried_object();
if ( ! $lrk_term || is_wp_error( $lrk_term ) ) {
	global $wp_query;
	$wp_query->set_404();
	status_header( 404 );
	include get_template_directory() . '/404.php';
	return;
}
get_header();

$lrk_slug = $lrk_term->slug;
$lrk_cat  = lrk_category_data( $lrk_slug );
if ( ! $lrk_cat ) {
	$lrk_cat = array(
		'slug'         => $lrk_slug,
		'name'         => $lrk_term->name,
		'shortName'    => $lrk_term->name,
		'summary'      => wp_strip_all_tags( $lrk_term->description ),
		'description'  => wp_strip_all_tags( $lrk_term->description ),
		'image'        => '/images/categories/' . $lrk_slug . '.webp',
		'coverProduct' => '',
		'subgroups'    => array(),
	);
}

$lrk_all      = lrk_all_products_ctx();
$lrk_items    = array();
$lrk_counts   = array();
$lrk_lowest   = array();
foreach ( $lrk_all as $lrk_p ) {
	$lrk_cs = $lrk_p['category'];
	$lrk_counts[ $lrk_cs ] = isset( $lrk_counts[ $lrk_cs ] ) ? $lrk_counts[ $lrk_cs ] + 1 : 1;
	if ( $lrk_p['price'] ) {
		$lrk_val = (float) $lrk_p['price']['price'];
		if ( ! isset( $lrk_lowest[ $lrk_cs ] ) || $lrk_val < $lrk_lowest[ $lrk_cs ] ) { $lrk_lowest[ $lrk_cs ] = $lrk_val; }
	}
	if ( $lrk_cs === $lrk_slug ) { $lrk_items[] = $lrk_p; }
}

$lrk_cat_list  = lrk_categories_data();
$lrk_count     = count( $lrk_items );
$lrk_has       = $lrk_count > 0;
$lrk_cat_link  = lrk_category_url( $lrk_slug );
$lrk_cat_url   = home_url( '/categories/' . $lrk_slug . '/' );
$lrk_catalogue = lrk_page_url( 'catalogue' );

$lrk_index = null;
foreach ( $lrk_cat_list as $lrk_i => $lrk_c ) {
	if ( $lrk_c['slug'] === $lrk_slug ) { $lrk_index = $lrk_i; break; }
}
$lrk_related = array();
if ( null !== $lrk_index && ! empty( $lrk_cat_list ) ) {
	$lrk_n = count( $lrk_cat_list );
	foreach ( array( 1, 2, 3 ) as $lrk_off ) {
		$lrk_rc = $lrk_cat_list[ ( $lrk_index + $lrk_off ) % $lrk_n ];
		if ( $lrk_rc['slug'] !== $lrk_slug ) { $lrk_related[] = $lrk_rc; }
	}
} else {
	foreach ( $lrk_cat_list as $lrk_rc ) {
		if ( $lrk_rc['slug'] !== $lrk_slug ) { $lrk_related[] = $lrk_rc; }
		if ( count( $lrk_related ) >= 3 ) { break; }
	}
}

$lrk_primary = lrk_primary_phone();

lrk_main_open();

ob_start();
?>
<div class="rounded-[1.75rem] border border-gold-400/30 bg-ivory-50/[0.06] p-3 backdrop-blur-sm">
	<div class="media-frame lrk-media-square relative aspect-square overflow-hidden rounded-[1.25rem] bg-card">
		<img alt="<?php echo esc_attr( lrk_category_image_alt( $lrk_cat, 'hero' ) ); ?>" decoding="async" class="lrk-studio-img object-cover" style="position:absolute;height:100%;width:100%;left:0;top:0;right:0;bottom:0;color:transparent" src="<?php echo esc_url( lrk_asset_image( $lrk_cat['image'] ) ); ?>"/>
	</div>
	<div class="mt-3 flex items-center justify-between gap-2 px-1.5 pb-1 font-display text-[0.64rem] font-extrabold uppercase tracking-[0.16em] text-gold-200/90">
		<span><?php echo $lrk_has ? esc_html( $lrk_count . ' products listed' ) : 'Range on enquiry'; ?></span>
		<span><?php echo $lrk_has ? ( lrk_sample_pricing() ? 'Sample prices shown' : 'MRP &amp; LRK price' ) : 'Price on enquiry'; ?></span>
	</div>
</div>
<?php
$lrk_aside = ob_get_clean();

echo lrk_page_hero( // phpcs:ignore WordPress.Security.EscapeOutput
	'Catalogue category',
	esc_html( $lrk_cat['name'] ),
	$lrk_cat['description'],
	array(
		array( 'name' => 'Product Catalogue', 'href' => $lrk_catalogue ),
		array( 'name' => $lrk_cat['name'], 'href' => $lrk_cat_url ),
	),
	'',
	$lrk_aside
);
?>
<section class="section bg-paper pt-12 sm:pt-14 lg:pt-16">
	<div class="container-lrk">
		<div class="grid gap-10 lg:grid-cols-12 lg:gap-12">
			<aside class="lg:col-span-3" aria-label="Category overview">
				<div class="space-y-5 lg:sticky lg:top-28">
					<div class="rounded-[1.5rem] border border-line bg-card p-5 shadow-card">
						<h2 class="font-display text-[0.68rem] font-extrabold uppercase tracking-[0.2em] text-gold-700">What’s in this category</h2>
						<?php if ( ! empty( $lrk_cat['subgroups'] ) ) : ?>
							<ul class="mt-4 space-y-2.5">
								<?php foreach ( $lrk_cat['subgroups'] as $lrk_group ) : ?>
									<li class="flex items-start gap-2.5 text-[0.88rem] text-ink-700">
										<span class="mt-0.5 flex h-4.5 w-4.5 shrink-0 items-center justify-center rounded-full bg-sage-100 text-emerald-800"><?php echo lrk_icon( 'check', 'h-3 w-3' ); ?></span>
										<?php echo esc_html( $lrk_group ); ?>
									</li>
								<?php endforeach; ?>
							</ul>
						<?php endif; ?>

						<div class="mt-5 flex items-center justify-between rounded-xl border border-line bg-ivory-100/70 px-3.5 py-2.5">
							<span class="flex items-center gap-2 text-[0.8rem] font-medium text-ink-600"><?php echo lrk_icon( 'layers', 'h-3.5 w-3.5 text-gold-700' ); ?>Listed online</span>
							<span class="font-display text-[0.84rem] font-extrabold text-forest-900"><?php echo esc_html( $lrk_count . ' ' . ( 1 === $lrk_count ? 'product' : 'products' ) ); ?></span>
						</div>

						<?php echo lrk_wa_button( lrk_wa_category( $lrk_cat['name'] ), 'Ask about this range', 'whatsapp', 'sm', 'mt-4 w-full' ); // phpcs:ignore WordPress.Security.EscapeOutput ?>
						<a href="<?php echo esc_url( lrk_tel_href( $lrk_primary['tel'] ) ); ?>" class="mt-2.5 inline-flex w-full items-center justify-center gap-2 rounded-full border border-line px-4 py-2.5 font-display text-[0.8rem] font-bold text-forest-900 transition-colors hover:border-gold-400"><?php echo lrk_icon( 'phone', 'h-3.5 w-3.5 text-gold-700' ); ?><?php echo esc_html( $lrk_primary['label'] ); ?></a>
					</div>

					<div class="rounded-[1.5rem] border border-gold-400/45 bg-gold-100/45 p-5">
						<div class="flex items-center gap-2.5"><?php echo lrk_icon( 'shield-check', 'h-4.5 w-4.5 text-emerald-800' ); ?><p class="font-display text-[0.8rem] font-bold text-forest-900">Pricing &amp; delivery</p></div>
						<p class="mt-2 text-[0.82rem] leading-relaxed text-ink-600">Every listed product shows its MRP and LRK giving price. Bulk or quantity pricing is confirmed on enquiry. Online orders are currently accepted within Hyderabad city only; Cash on Delivery is not available.<?php echo lrk_sample_pricing() ? ' Sample prices are shown for preview only.' : ''; ?></p>
						<a href="<?php echo esc_url( add_query_arg( 'category', $lrk_slug, $lrk_catalogue ) ); ?>" class="mt-3.5 inline-flex items-center gap-1.5 font-display text-[0.78rem] font-bold text-emerald-800 transition-colors hover:text-forest-900">Search within this category<?php echo lrk_icon( 'arrow-right', 'h-3.5 w-3.5' ); ?></a>
					</div>
				</div>
			</aside>

			<div class="min-w-0 lg:col-span-9">
				<?php if ( $lrk_has ) : ?>
					<div class="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
						<div>
							<p class="eyebrow eyebrow-plain text-[0.64rem]"><?php echo lrk_sample_pricing() ? 'Sample prices shown' : 'MRP &amp; LRK giving price'; ?></p>
							<h2 class="title-md mt-2 text-forest-900"><?php echo esc_html( $lrk_count . ' ' . ( 1 === $lrk_count ? 'product' : 'products' ) . ' in ' . $lrk_cat['name'] ); ?></h2>
						</div>
						<p class="max-w-sm text-[0.84rem] leading-relaxed text-ink-500 sm:text-right">Tap any product for its full details, MRP, giving price and a ready-to-send WhatsApp enquiry.</p>
					</div>

					<div class="mt-8 grid grid-cols-1 gap-4 min-[460px]:grid-cols-2 sm:gap-5 xl:grid-cols-3">
						<?php foreach ( $lrk_items as $lrk_p ) : ?>
							<?php echo lrk_product_card( $lrk_p ); // phpcs:ignore WordPress.Security.EscapeOutput ?>
						<?php endforeach; ?>
					</div>
				<?php else : ?>
					<div class="overflow-hidden rounded-[1.75rem] border border-line bg-card shadow-card">
						<div class="grid sm:grid-cols-5">
						<div class="media-frame lrk-media-square relative aspect-square w-full overflow-hidden sm:col-span-2">
							<img alt="<?php echo esc_attr( lrk_category_image_alt( $lrk_cat ) ); ?>" class="lrk-studio-img object-cover" style="position:absolute;height:100%;width:100%;left:0;top:0;right:0;bottom:0;color:transparent" src="<?php echo esc_url( lrk_asset_image( $lrk_cat['image'] ) ); ?>"/>
						</div>
						<div class="p-6 sm:col-span-3 sm:p-9">
							<p class="eyebrow eyebrow-plain text-[0.64rem]">Available on enquiry</p>
							<h2 class="title-md mt-2 text-forest-900">This range is available on enquiry</h2>
							<p class="mt-3 max-w-2xl text-[0.94rem] leading-relaxed text-ink-600">We are still adding individual product listings and photography for the <?php echo esc_html( $lrk_cat['name'] ); ?> range. The items below are part of what customers ask us for — send us what you need and our team will confirm the available models, current price and quantity options.</p>
							<div class="mt-8 flex flex-wrap gap-3">
								<?php echo lrk_wa_button( lrk_wa_category( $lrk_cat['name'] ), 'Enquire about this range', 'whatsapp', 'lg' ); // phpcs:ignore WordPress.Security.EscapeOutput ?>
								<a href="<?php echo esc_url( $lrk_catalogue ); ?>" class="btn btn-outline-dark btn-lg group">Browse the catalogue<?php echo lrk_icon( 'arrow-right', 'h-4 w-4 transition-transform duration-300 group-hover:translate-x-1' ); ?></a>
							</div>
							<p class="mt-5 text-[0.82rem] leading-relaxed text-ink-500">Online orders are currently available within Hyderabad city only. Prices are confirmed on enquiry; Cash on Delivery is not available.</p>
						</div>
						</div>
					</div>
				<?php endif; ?>

				<div class="mt-8 flex flex-col items-start justify-between gap-4 rounded-[1.5rem] border border-line bg-card px-5 py-5 sm:flex-row sm:items-center sm:px-6">
					<p class="text-[0.9rem] leading-relaxed text-ink-600"><strong class="font-display font-bold text-forest-900">Wholesale or retail?</strong> Both single-piece and bulk orders are available across every category.</p>
					<a href="<?php echo esc_url( lrk_page_url( 'wholesale' ) ); ?>" class="btn btn-primary btn-sm shrink-0">Wholesale enquiries<?php echo lrk_icon( 'arrow-up-right', 'h-3.5 w-3.5' ); ?></a>
				</div>
			</div>
		</div>
	</div>
</section>

<section class="section bg-ivory-50 pt-14 sm:pt-16">
	<div class="container-lrk">
		<div class="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
			<div>
				<p class="eyebrow">Keep exploring</p>
				<h2 class="title-md mt-3 text-forest-900">Related categories</h2>
			</div>
			<a href="<?php echo esc_url( $lrk_catalogue ); ?>" class="btn btn-outline-dark btn-sm group">All <?php echo esc_html( (string) count( $lrk_cat_list ) ); ?> categories<?php echo lrk_icon( 'arrow-right', 'h-3.5 w-3.5 transition-transform duration-300 group-hover:translate-x-1' ); ?></a>
		</div>
		<div class="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-3 lg:gap-6">
			<?php foreach ( $lrk_related as $lrk_rc ) : ?>
				<?php
				echo lrk_category_card( // phpcs:ignore WordPress.Security.EscapeOutput
					$lrk_rc,
					null,
					isset( $lrk_counts[ $lrk_rc['slug'] ] ) ? $lrk_counts[ $lrk_rc['slug'] ] : 0,
					isset( $lrk_lowest[ $lrk_rc['slug'] ] ) ? $lrk_lowest[ $lrk_rc['slug'] ] : null
				);
				?>
			<?php endforeach; ?>
		</div>
	</div>
</section>

<div class="bg-ivory-50 pb-20 pt-4 lg:pb-24">
	<?php
	echo lrk_cta_band( // phpcs:ignore WordPress.Security.EscapeOutput
		'Not sure which model fits?',
		'Tell us how you plan to use it — we’ll <span class="serif-accent text-gold-300">guide you.</span>',
		'Share your requirement for ' . $lrk_cat['name'] . ' on WhatsApp. Our team will suggest available options and confirm current pricing.',
		lrk_wa_button( lrk_wa_category( $lrk_cat['name'] ), 'Ask on WhatsApp', 'gold', 'lg' )
		. '<a href="' . esc_url( lrk_page_url( 'contact' ) ) . '" class="btn btn-outline-light btn-lg">Contact LRK' . lrk_icon( 'arrow-right', 'h-4 w-4' ) . '</a>'
	);
	?>
</div>
<?php
lrk_main_close();

lrk_print_jsonld( lrk_breadcrumb_jsonld( array(
	array( 'name' => 'Product Catalogue', 'href' => $lrk_catalogue ),
	array( 'name' => $lrk_cat['name'], 'href' => $lrk_cat_url ),
) ) );
if ( $lrk_has ) {
	lrk_print_jsonld( lrk_itemlist_jsonld( $lrk_items, $lrk_cat['name'] . ' — LRK Catalogue', $lrk_cat_url ) );
}
get_footer();
