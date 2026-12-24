<?php
/**
 * Single product page (/products/{slug}/). Mirrors src/app/products/[slug]/page.tsx.
 * Prices come from WooCommerce regular price (MRP) and sale price (LRK giving price).
 */
if ( ! defined( 'ABSPATH' ) ) { exit; }

if ( ! have_posts() ) {
	global $wp_query;
	$wp_query->set_404();
	status_header( 404 );
	include get_template_directory() . '/404.php';
	return;
}
get_header();

$lrk_primary   = lrk_primary_phone();
$lrk_secondary = lrk_secondary_phone();
$lrk_catalogue = lrk_page_url( 'catalogue' );
$lrk_sample    = lrk_sample_pricing();
$lrk_types     = implode( ' · ', lrk_data( 'site' )['site']['businessTypeList'] );

while ( have_posts() ) :
	the_post();
	$lrk_p = lrk_product_ctx( get_the_ID() );
	if ( ! $lrk_p ) { continue; }

	$lrk_price    = $lrk_p['price'];
	$lrk_cat_link = lrk_category_url( $lrk_p['category'] );

	// Related: same category first, then featured from other categories (max 4).
	$lrk_all     = lrk_all_products_ctx();
	$lrk_same    = array();
	$lrk_fallback = array();
	foreach ( $lrk_all as $lrk_item ) {
		if ( $lrk_item['slug'] === $lrk_p['slug'] ) { continue; }
		if ( $lrk_item['category'] === $lrk_p['category'] ) { $lrk_same[] = $lrk_item; }
		elseif ( $lrk_item['featured'] ) { $lrk_fallback[] = $lrk_item; }
	}
	$lrk_related = array_slice( array_merge( $lrk_same, $lrk_fallback ), 0, 4 );

	lrk_main_open();
	?>
	<div class="border-b border-line bg-ivory-50">
		<div class="container-lrk py-4">
			<?php
			echo lrk_breadcrumbs( array( // phpcs:ignore WordPress.Security.EscapeOutput
				array( 'name' => 'Product Catalogue', 'href' => $lrk_catalogue ),
				array( 'name' => $lrk_p['cat_name'], 'href' => $lrk_cat_link ),
				array( 'name' => $lrk_p['name'], 'href' => $lrk_p['url'] ),
			) );
			?>
		</div>
	</div>

	<section class="bg-paper pb-16 pt-8 lg:pb-20 lg:pt-10">
		<div class="container-lrk">
			<div class="grid gap-10 lg:grid-cols-12 lg:gap-12">
				<div class="lg:col-span-6">
					<div class="lg:sticky lg:top-28">
						<div class="lrk-stage-card relative overflow-hidden rounded-[2rem] border border-line bg-card shadow-soft" data-lrk-stage>
							<div class="media-frame lrk-media-square lrk-stage-frame relative aspect-square" data-lrk-tilt-stage>
								<img alt="<?php echo esc_attr( $lrk_p['image_alt'] ); ?>" loading="eager" fetchpriority="high" decoding="async" class="lrk-studio-img object-cover" data-lrk-main-image style="position:absolute;height:100%;width:100%;left:0;top:0;right:0;bottom:0;color:transparent" src="<?php echo esc_url( $lrk_p['image'] ); ?>"/>
								<span class="absolute left-4 top-4 rounded-full border border-line/80 bg-ivory-50/92 px-3 py-1.5 font-display text-[0.66rem] font-extrabold uppercase tracking-[0.16em] text-forest-900 backdrop-blur sm:left-5 sm:top-5"><?php echo $lrk_p['code'] ? esc_html( 'Catalogue code ' . $lrk_p['code'] ) : 'Catalogue item'; ?></span>
								<span class="absolute right-4 top-4 rounded-full bg-forest-900/90 px-3 py-1.5 font-display text-[0.64rem] font-extrabold uppercase tracking-[0.16em] text-gold-300 backdrop-blur sm:right-5 sm:top-5"><?php echo esc_html( $lrk_price ? ( $lrk_price['has_discount'] ? $lrk_price['discount_percent'] . '% off' : 'MRP price' ) : 'Price on Request' ); ?></span>
								<button type="button" class="lrk-3d-open" data-lrk-3d-open aria-haspopup="dialog" aria-controls="lrk-3d-viewer" aria-label="<?php echo esc_attr( 'Open 3D view of ' . $lrk_p['name'] ); ?>">
									<svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" class="h-4 w-4"><path d="M21 8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16Z"/><path d="m3.3 7 8.7 5 8.7-5"/><path d="M12 22V12"/></svg>
									<span>3D view</span>
								</button>
							</div>
							<div class="flex flex-wrap items-center justify-between gap-2 border-t border-line px-5 py-4 text-[0.78rem] text-ink-500 sm:px-6">
								<span class="inline-flex items-center gap-2"><?php echo lrk_icon( 'check', 'h-3.5 w-3.5 text-emerald-700' ); ?>Real LRK catalogue photograph · studio presentation</span>
								<span class="font-medium text-ink-600"><?php echo esc_html( $lrk_p['cat_name'] ); ?></span>
							</div>
						</div>

						<div class="mt-4 grid gap-3 sm:grid-cols-2">
							<div class="flex items-start gap-3 rounded-2xl border border-line bg-card px-4 py-3.5">
								<?php echo lrk_icon( 'shield-check', 'mt-0.5 h-4.5 w-4.5 shrink-0 text-gold-700' ); ?>
								<div>
									<p class="font-display text-[0.82rem] font-bold text-forest-900">Single piece or bulk</p>
									<p class="mt-0.5 text-[0.78rem] leading-relaxed text-ink-500">Retail and wholesale quantities both available.</p>
								</div>
							</div>
							<div class="flex items-start gap-3 rounded-2xl border border-line bg-card px-4 py-3.5">
								<?php echo lrk_icon( 'truck', 'mt-0.5 h-4.5 w-4.5 shrink-0 text-gold-700' ); ?>
								<div>
									<p class="font-display text-[0.82rem] font-bold text-forest-900">Hyderabad online orders</p>
									<p class="mt-0.5 text-[0.78rem] leading-relaxed text-ink-500">Online orders currently within Hyderabad city only.</p>
								</div>
							</div>
						</div>
					</div>
				</div>

				<div class="lg:col-span-6">
					<a href="<?php echo esc_url( $lrk_cat_link ); ?>" class="eyebrow eyebrow-plain text-[0.66rem] transition-colors hover:text-forest-900"><?php echo esc_html( $lrk_p['cat_name'] ); ?></a>
					<h1 class="mt-3.5 font-display text-[clamp(1.9rem,3.3vw,2.85rem)] font-bold leading-[1.06] tracking-[-0.03em] text-forest-900"><?php echo esc_html( $lrk_p['name'] ); ?></h1>

					<div class="mt-4 flex flex-wrap items-center gap-2">
						<?php if ( $lrk_p['code'] ) : ?><span class="rounded-full border border-line-strong bg-ivory-50 px-3 py-1 text-[0.76rem] font-semibold text-ink-700">Code: <?php echo esc_html( $lrk_p['code'] ); ?></span><?php endif; ?>
						<span class="rounded-full border border-line bg-ivory-50 px-3 py-1 text-[0.76rem] font-medium text-ink-600"><?php echo esc_html( $lrk_p['type'] ); ?></span>
						<span class="rounded-full border border-sage-200 bg-sage-50 px-3 py-1 text-[0.76rem] font-medium text-emerald-700"><?php echo esc_html( $lrk_types ); ?></span>
					</div>

					<p class="lede mt-5"><?php echo esc_html( $lrk_p['description'] ); ?></p>

					<div class="mt-7 rounded-[1.6rem] border border-gold-400/60 bg-gradient-to-br from-gold-100/70 via-ivory-50 to-ivory-50 p-5 shadow-card sm:p-6">
						<div class="flex flex-wrap items-start justify-between gap-4">
							<?php if ( $lrk_price ) : ?>
								<div class="min-w-0">
									<div class="flex flex-wrap items-center gap-2">
										<p class="eyebrow eyebrow-plain text-[0.62rem]">LRK giving price</p>
										<?php if ( $lrk_sample ) : ?><span class="rounded-full border border-gold-500/50 bg-ivory-50 px-2.5 py-0.5 font-display text-[0.58rem] font-extrabold uppercase tracking-[0.14em] text-gold-700">Sample price</span><?php endif; ?>
									</div>
									<div class="mt-2.5 flex flex-wrap items-end gap-x-3 gap-y-1.5">
										<p class="font-display text-[2.15rem] font-extrabold leading-none tracking-[-0.035em] text-forest-900"><?php echo esc_html( $lrk_price['price_label'] ); ?></p>
										<?php if ( $lrk_price['has_discount'] ) : ?><p class="text-[0.92rem] font-medium text-ink-600">MRP <span class="line-through decoration-ink-400/80"><?php echo esc_html( $lrk_price['mrp_label'] ); ?></span></p><?php endif; ?>
										<?php if ( $lrk_price['has_discount'] ) : ?><span class="rounded-full bg-forest-900 px-2.5 py-1 font-display text-[0.64rem] font-extrabold uppercase tracking-[0.12em] text-gold-300"><?php echo esc_html( $lrk_price['discount_percent'] . '% off' ); ?></span><?php endif; ?>
									</div>
									<?php if ( $lrk_price['has_discount'] ) : ?><p class="mt-2 text-[0.88rem] font-bold text-emerald-800">You save <?php echo esc_html( $lrk_price['discount_amount_label'] ); ?> on this product</p><?php endif; ?>
									<p class="mt-2 max-w-md text-[0.86rem] leading-relaxed text-ink-600"><?php echo $lrk_sample ? 'Sample price shown only to preview the MRP and discount layout. Final prices, availability and bulk rates will be confirmed by our team before launch.' : 'MRP compared with LRK’s current giving price. Availability and bulk or quantity pricing are confirmed by our team when you enquire — no payment is collected on this website.'; ?></p>
								</div>
							<?php else : ?>
								<div>
									<p class="eyebrow eyebrow-plain text-[0.62rem]">Price</p>
									<p class="mt-1.5 font-display text-[1.65rem] font-extrabold tracking-[-0.03em] text-forest-900">Price on Request</p>
									<p class="mt-1.5 max-w-md text-[0.86rem] leading-relaxed text-ink-600">Prices depend on the model, quantity and current availability. Our team confirms the latest price when you enquire — no payment is collected on this website.</p>
								</div>
							<?php endif; ?>
							<span class="rounded-full border border-line bg-ivory-50 px-3 py-1.5 font-display text-[0.62rem] font-extrabold uppercase tracking-[0.14em] text-gold-700">No online payment</span>
						</div>

						<div class="mt-5 flex flex-col gap-2.5 sm:flex-row">
							<?php echo lrk_wa_button( lrk_wa_product( $lrk_p['name'], $lrk_p['code'] ), 'Enquire on WhatsApp', 'whatsapp', 'lg', 'sm:flex-1' ); // phpcs:ignore WordPress.Security.EscapeOutput ?>
							<a href="<?php echo esc_url( lrk_tel_href( $lrk_primary['tel'] ) ); ?>" class="btn btn-outline-dark btn-lg"><?php echo lrk_icon( 'phone', 'h-4 w-4 text-gold-700' ); ?>Call to enquire</a>
						</div>

						<a href="#enquiry" class="mt-4 inline-flex items-center gap-2 rounded-full font-display text-[0.82rem] font-bold text-emerald-800 transition-colors hover:text-forest-900">Prefer a form? Send a product enquiry<?php echo lrk_icon( 'arrow-down', 'h-3.5 w-3.5' ); ?></a>
					</div>

					<div class="mt-7">
						<h2 class="font-display text-[0.72rem] font-extrabold uppercase tracking-[0.2em] text-gold-700">Product details</h2>
						<?php if ( ! empty( $lrk_p['details'] ) ) : ?>
							<ul class="mt-3.5 grid gap-2 sm:grid-cols-2">
								<?php foreach ( $lrk_p['details'] as $lrk_d ) : ?>
									<li class="flex items-start gap-2 text-[0.88rem] text-ink-700"><?php echo lrk_icon( 'check', 'mt-0.5 h-3.5 w-3.5 shrink-0 text-emerald-700' ); ?><?php echo esc_html( $lrk_d ); ?></li>
								<?php endforeach; ?>
							</ul>
						<?php endif; ?>

						<dl class="mt-5 overflow-hidden rounded-2xl border border-line bg-card text-[0.86rem]">
							<div class="flex flex-col gap-1 px-4 py-3 sm:flex-row sm:items-center sm:gap-4 sm:px-5">
								<dt class="w-40 shrink-0 font-display text-[0.78rem] font-bold text-ink-500">Category</dt>
								<dd class="text-ink-800"><a href="<?php echo esc_url( $lrk_cat_link ); ?>" class="inline-flex items-center gap-1 font-semibold text-emerald-800 underline decoration-gold-400 decoration-2 underline-offset-4 hover:text-forest-900"><?php echo esc_html( $lrk_p['cat_name'] ); ?><?php echo lrk_icon( 'arrow-up-right', 'h-3.5 w-3.5' ); ?></a></dd>
							</div>
							<div class="flex flex-col gap-1 border-t border-line/80 px-4 py-3 sm:flex-row sm:items-center sm:gap-4 sm:px-5">
								<dt class="w-40 shrink-0 font-display text-[0.78rem] font-bold text-ink-500">Product type</dt>
								<dd class="text-ink-800"><?php echo esc_html( $lrk_p['type'] ); ?></dd>
							</div>
							<div class="flex flex-col gap-1 border-t border-line/80 px-4 py-3 sm:flex-row sm:items-center sm:gap-4 sm:px-5">
								<dt class="w-40 shrink-0 font-display text-[0.78rem] font-bold text-ink-500">Catalogue code</dt>
								<dd class="text-ink-800"><?php echo esc_html( $lrk_p['code'] ? $lrk_p['code'] : 'Not listed in the catalogue' ); ?></dd>
							</div>
							<div class="flex flex-col gap-1 border-t border-line/80 px-4 py-3 sm:flex-row sm:items-center sm:gap-4 sm:px-5">
								<dt class="w-40 shrink-0 font-display text-[0.78rem] font-bold text-ink-500">Availability</dt>
								<dd class="text-ink-800">Confirmed on enquiry</dd>
							</div>
							<div class="flex flex-col gap-1 border-t border-line/80 px-4 py-3 sm:flex-row sm:items-center sm:gap-4 sm:px-5">
								<dt class="w-40 shrink-0 font-display text-[0.78rem] font-bold text-ink-500">Delivery</dt>
								<dd class="text-ink-800">Online orders within Hyderabad city only</dd>
							</div>
							<div class="flex flex-col gap-1 border-t border-line/80 px-4 py-3 sm:flex-row sm:items-center sm:gap-4 sm:px-5">
								<dt class="w-40 shrink-0 font-display text-[0.78rem] font-bold text-ink-500">Cash on Delivery</dt>
								<dd class="text-ink-800">Not available</dd>
							</div>
						</dl>

						<p class="mt-4 text-[0.8rem] leading-relaxed text-ink-500">Product photographs and catalogue references are provided for identification. Please confirm the exact model, size and pack contents with our team when enquiring.</p>
					</div>
				</div>
			</div>
		</div>
	</section>

	<section id="enquiry" class="section bg-ivory-50 py-16 sm:py-20">
		<div class="container-lrk">
			<div class="grid gap-10 lg:grid-cols-12 lg:gap-12">
				<div class="lg:col-span-5">
					<p class="eyebrow">Enquire about this product</p>
					<h2 class="title-lg mt-4 text-forest-900">Confirm price &amp; <span class="serif-accent text-emerald-700">availability.</span></h2>
					<p class="lede mt-5 max-w-lg">Mention <strong class="font-semibold text-forest-900"><?php echo esc_html( $lrk_p['name'] ); ?></strong><?php if ( $lrk_p['code'] ) : ?> (code <strong class="font-semibold text-forest-900"><?php echo esc_html( $lrk_p['code'] ); ?></strong>)<?php endif; ?> and the quantity you need. If you are in Hyderabad and want an online order, include your delivery PIN code.</p>

					<ul class="mt-8 space-y-4">
						<li class="flex items-start gap-4">
							<span class="flex h-11 w-11 shrink-0 items-center justify-center rounded-full border border-gold-400/50 bg-gold-100/60 text-emerald-800"><?php echo lrk_icon( 'phone', 'h-[1.15rem] w-[1.15rem]' ); ?></span>
							<div>
								<p class="font-display text-[0.72rem] font-extrabold uppercase tracking-[0.18em] text-gold-700">Call or WhatsApp</p>
								<p class="mt-1 flex flex-wrap gap-x-4 gap-y-1 text-[0.92rem] text-ink-700">
									<a href="<?php echo esc_url( lrk_tel_href( $lrk_primary['tel'] ) ); ?>" class="font-medium text-forest-900 underline decoration-gold-400/70 decoration-2 underline-offset-4 hover:text-emerald-700"><?php echo esc_html( $lrk_primary['label'] ); ?></a>
									<a href="<?php echo esc_url( lrk_tel_href( $lrk_secondary['tel'] ) ); ?>" class="font-medium text-forest-900 underline decoration-gold-400/70 decoration-2 underline-offset-4 hover:text-emerald-700"><?php echo esc_html( $lrk_secondary['label'] ); ?></a>
								</p>
								<p class="mt-1 text-[0.8rem] text-ink-500">Store hours <?php echo esc_html( lrk_setting( 'hours_display' ) ); ?> · <?php echo esc_html( lrk_setting( 'hours_note' ) ); ?></p>
							</div>
						</li>
						<li class="flex items-start gap-4">
							<span class="flex h-11 w-11 shrink-0 items-center justify-center rounded-full border border-gold-400/50 bg-gold-100/60 text-emerald-800"><?php echo lrk_icon( 'mail', 'h-[1.15rem] w-[1.15rem]' ); ?></span>
							<div>
								<p class="font-display text-[0.72rem] font-extrabold uppercase tracking-[0.18em] text-gold-700">Email</p>
								<a href="<?php echo esc_url( lrk_mailto( 'Enquiry: ' . $lrk_p['name'] . ( $lrk_p['code'] ? ' (' . $lrk_p['code'] . ')' : '' ) ) ); ?>" class="mt-1 inline-block break-all text-[0.92rem] font-medium text-forest-900 underline decoration-gold-400/70 decoration-2 underline-offset-4 hover:text-emerald-700"><?php echo esc_html( lrk_setting( 'email' ) ); ?></a>
							</div>
						</li>
						<li class="flex items-start gap-4">
							<span class="flex h-11 w-11 shrink-0 items-center justify-center rounded-full border border-gold-400/50 bg-gold-100/60 text-emerald-800"><?php echo lrk_icon( 'map-pin', 'h-[1.15rem] w-[1.15rem]' ); ?></span>
							<div>
								<p class="font-display text-[0.72rem] font-extrabold uppercase tracking-[0.18em] text-gold-700">Visit the store</p>
								<p class="mt-1 text-[0.92rem] leading-relaxed text-ink-700"><?php echo esc_html( lrk_address_line( false ) ); ?></p>
							</div>
						</li>
					</ul>

					<div class="mt-7 flex items-start gap-3 rounded-2xl border border-line bg-card px-4 py-3.5 text-[0.84rem] leading-relaxed text-ink-600">
						<?php echo lrk_icon( 'clock', 'mt-0.5 h-4 w-4 shrink-0 text-gold-700' ); ?>
						<p>Our team usually responds during store hours (<?php echo esc_html( lrk_setting( 'hours_display' ) ); ?>). Online ordering is not live yet — we confirm price, availability and delivery personally before anything is paid.</p>
					</div>
				</div>

				<div class="lg:col-span-7">
					<?php
					echo lrk_enquiry_form_card( array( // phpcs:ignore WordPress.Security.EscapeOutput
						'form_id'     => 'product-enquiry-' . $lrk_p['slug'],
						'product'     => array( 'name' => $lrk_p['name'], 'code' => $lrk_p['code'] ),
						'title'       => 'Enquire about ' . $lrk_p['name'],
						'description' => 'Share your name, phone number and the quantity you need. On the next step you can open WhatsApp with your message ready to review and send yourself.',
						'eyebrow'     => 'Product enquiry',
					) );
					?>
				</div>
			</div>
		</div>
	</section>

	<?php if ( ! empty( $lrk_related ) ) : ?>
		<section class="section bg-paper pt-16 sm:pt-20" aria-labelledby="related-heading">
			<div class="container-lrk">
				<div class="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
					<div>
						<p class="eyebrow">Keep browsing</p>
						<h2 id="related-heading" class="title-md mt-3 text-forest-900">More from the catalogue</h2>
					</div>
					<a href="<?php echo esc_url( $lrk_cat_link ); ?>" class="btn btn-outline-dark btn-sm group">All <?php echo esc_html( $lrk_p['cat_name'] ); ?><?php echo lrk_icon( 'arrow-right', 'h-3.5 w-3.5 transition-transform duration-300 group-hover:translate-x-1' ); ?></a>
				</div>
				<div class="mt-8 grid grid-cols-1 gap-4 min-[460px]:grid-cols-2 sm:gap-5 lg:grid-cols-4">
					<?php foreach ( $lrk_related as $lrk_item ) : ?>
						<?php echo lrk_product_card( $lrk_item ); // phpcs:ignore WordPress.Security.EscapeOutput ?>
					<?php endforeach; ?>
				</div>
			</div>
		</section>
	<?php endif; ?>

	<div class="bg-paper pb-20 pt-4 lg:pb-24">
		<?php
		echo lrk_cta_band( // phpcs:ignore WordPress.Security.EscapeOutput
			'Prefer to talk it through?',
			'Send us the product code — we’ll do the <span class="serif-accent text-gold-300">rest.</span>',
			'Message our team on WhatsApp for the current price and availability of this product, or ask about alternatives in the same range.',
			lrk_wa_button( lrk_wa_product( $lrk_p['name'], $lrk_p['code'] ), 'Enquire on WhatsApp', 'gold', 'lg' )
			. lrk_wa_button( lrk_wa_general(), 'Ask a general question', 'outline-light', 'lg' )
		);
		?>
	</div>
	<?php lrk_main_close(); ?>
	<!-- 3D photo viewer: rotates, tilts and zooms this product's real studio visual. -->
	<div class="lrk-3d-modal" id="lrk-3d-viewer" data-lrk-3d-modal hidden>
		<div class="lrk-3d-backdrop" data-lrk-3d-close></div>
		<div class="lrk-3d-dialog" role="dialog" aria-modal="true" aria-labelledby="lrk-3d-title" aria-describedby="lrk-3d-desc" tabindex="-1" data-lrk-3d-dialog>
			<div class="lrk-3d-head">
				<div class="min-w-0">
					<p class="eyebrow eyebrow-plain text-[0.62rem]">3D photo view</p>
					<h2 id="lrk-3d-title" class="lrk-3d-title"><?php echo esc_html( $lrk_p['name'] ); ?></h2>
					<p id="lrk-3d-desc" class="lrk-3d-sub">Drag to rotate, scroll or pinch to zoom. This 3D view rotates and magnifies the studio photograph of the product.</p>
				</div>
				<button type="button" class="lrk-3d-close" data-lrk-3d-close aria-label="Close 3D view"><?php echo lrk_icon( 'x', 'h-5 w-5' ); ?></button>
			</div>
			<div class="lrk-3d-scene" data-lrk-3d-scene tabindex="0" role="application" aria-label="<?php echo esc_attr( 'Interactive 3D view of ' . $lrk_p['name'] . '. Drag or use the arrow keys to rotate, plus and minus to zoom.' ); ?>">
				<div class="lrk-3d-floor" aria-hidden="true"></div>
				<div class="lrk-3d-card" data-lrk-3d-card>
					<img src="<?php echo esc_url( $lrk_p['image'] ); ?>" alt="" draggable="false" class="lrk-3d-img" data-lrk-3d-img/>
					<span class="lrk-3d-glare" aria-hidden="true"></span>
				</div>
			</div>
			<div class="lrk-3d-controls">
				<div class="lrk-3d-btns">
					<button type="button" class="lrk-3d-ctrl" data-lrk-3d-zoom="out" aria-label="Zoom out"><svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" class="h-4 w-4"><path d="M5 12h14"/></svg></button>
					<button type="button" class="lrk-3d-ctrl" data-lrk-3d-zoom="in" aria-label="Zoom in"><svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" class="h-4 w-4"><path d="M5 12h14"/><path d="M12 5v14"/></svg></button>
					<button type="button" class="lrk-3d-ctrl lrk-3d-ctrl-wide" data-lrk-3d-spin aria-pressed="false"><svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" class="h-4 w-4"><polygon points="6 3 20 12 6 21 6 3"/></svg><span>Auto-rotate</span></button>
					<button type="button" class="lrk-3d-ctrl lrk-3d-ctrl-wide" data-lrk-3d-reset><?php echo lrk_icon( 'rotate-ccw', 'h-4 w-4' ); ?><span>Reset view</span></button>
				</div>
				<p class="lrk-3d-hint">Drag to rotate · Arrow keys · Scroll to zoom</p>
			</div>
		</div>
	</div>

	<?php
	lrk_print_jsonld( lrk_breadcrumb_jsonld( array(
		array( 'name' => 'Product Catalogue', 'href' => $lrk_catalogue ),
		array( 'name' => $lrk_p['cat_name'], 'href' => $lrk_cat_link ),
		array( 'name' => $lrk_p['name'], 'href' => $lrk_p['url'] ),
	) ) );
	lrk_print_jsonld( lrk_product_jsonld( $lrk_p ) );
endwhile;

get_footer();
