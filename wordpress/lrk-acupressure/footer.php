<?php
/**
 * Site footer: link columns, category list, store details, policy links with
 * live pending badges, search dialog, mobile drawer and the shared WhatsApp
 * hand-off panel template.
 */
if ( ! defined( 'ABSPATH' ) ) { exit; }

$lrk_primary   = lrk_primary_phone();
$lrk_secondary = lrk_secondary_phone();
$lrk_nav       = lrk_nav_items();
$lrk_cats      = lrk_categories_data();
$lrk_cat_total = count( $lrk_cats );
$lrk_policies  = lrk_data( 'site' )['policyLinks'];
foreach ( $lrk_policies as $lrk_i => $lrk_pol ) {
	$lrk_policies[ $lrk_i ]['slug'] = trim( (string) wp_parse_url( $lrk_pol['href'], PHP_URL_PATH ), '/' );
}
$lrk_home      = home_url( '/' );
$lrk_assets    = get_template_directory_uri() . '/assets/images';
?>
<footer class="relative overflow-hidden bg-forest-950 text-ivory-100">
	<div aria-hidden="true" class="h-px w-full bg-gradient-to-r from-transparent via-gold-400/60 to-transparent"></div>
	<div aria-hidden="true" class="pointer-events-none absolute -right-40 -top-40 h-[28rem] w-[28rem] rounded-full border border-gold-400/10"></div>
	<div aria-hidden="true" class="pointer-events-none absolute -right-24 -top-24 h-[20rem] w-[20rem] rounded-full border border-gold-400/10"></div>
	<div class="container-lrk relative py-16 lg:py-20">
		<div class="grid gap-12 lg:grid-cols-12 lg:gap-8">
			<div class="lg:col-span-4">
				<a aria-label="<?php echo esc_attr( lrk_setting( 'business_name' ) . ' — Home' ); ?>" class="inline-block rounded-2xl focus-visible:outline-offset-4" href="<?php echo esc_url( $lrk_home ); ?>">
					<img alt="<?php echo esc_attr( lrk_setting( 'business_name' ) ); ?>" loading="lazy" width="640" height="640" decoding="async" class="h-auto w-40 rounded-2xl bg-black ring-1 ring-gold-400/25 sm:w-44" style="color:transparent" src="<?php echo esc_url( $lrk_assets . '/brand/lrk-logo-full.png' ); ?>"/>
				</a>
				<p class="mt-6 max-w-sm text-[0.92rem] leading-relaxed text-ivory-100/65">LRK Acupressure Healthcare Systems is a Hyderabad-based wholesaler, distributor and retailer of acupressure, acupuncture, Sujok, magnetic therapy, orthopaedic support, physiotherapy, massage and wellness products. Single-piece and bulk purchases are available, with online orders currently accepted within Hyderabad city only.</p>
				<div class="mt-6 flex flex-wrap gap-2">
					<span class="rounded-full border border-gold-400/25 bg-gold-400/[0.06] px-3 py-1 font-display text-[0.64rem] font-bold uppercase tracking-[0.16em] text-gold-300">Wholesaler</span>
					<span class="rounded-full border border-gold-400/25 bg-gold-400/[0.06] px-3 py-1 font-display text-[0.64rem] font-bold uppercase tracking-[0.16em] text-gold-300">Distributor</span>
					<span class="rounded-full border border-gold-400/25 bg-gold-400/[0.06] px-3 py-1 font-display text-[0.64rem] font-bold uppercase tracking-[0.16em] text-gold-300">Retailer</span>
				</div>
				<div class="mt-6 flex items-center gap-2.5">
					<a href="<?php echo esc_url( lrk_setting( 'instagram_url' ) ); ?>" target="_blank" rel="noopener noreferrer" aria-label="<?php echo esc_attr( 'LRK on Instagram (' . lrk_setting( 'instagram_handle' ) . ')' ); ?>" class="inline-flex h-11 w-11 items-center justify-center rounded-full border border-ivory-100/15 text-ivory-100/80 transition-colors hover:border-gold-400 hover:text-gold-300">
						<?php echo lrk_instagram_icon( 'h-[1.15rem] w-[1.15rem]' ); ?>
					</a>
					<a href="<?php echo esc_url( lrk_wa_general() ); ?>" target="_blank" rel="noopener noreferrer" aria-label="Message LRK on WhatsApp" class="inline-flex h-11 w-11 items-center justify-center rounded-full border border-ivory-100/15 text-ivory-100/80 transition-colors hover:border-gold-400 hover:text-gold-300">
						<?php echo lrk_whatsapp_icon( 'h-[1.15rem] w-[1.15rem]' ); ?>
					</a>
					<a href="<?php echo esc_url( lrk_mailto( 'Enquiry — LRK Acupressure Healthcare Systems' ) ); ?>" aria-label="<?php echo esc_attr( 'Email LRK at ' . lrk_setting( 'email' ) ); ?>" class="inline-flex h-11 w-11 items-center justify-center rounded-full border border-ivory-100/15 text-ivory-100/80 transition-colors hover:border-gold-400 hover:text-gold-300">
						<?php echo lrk_icon( 'mail', 'h-[1.05rem] w-[1.05rem]' ); ?>
					</a>
				</div>
			</div>

			<div class="lg:col-span-2">
				<h2 class="font-display text-[0.68rem] font-extrabold uppercase tracking-[0.22em] text-gold-400">Explore</h2>
				<ul class="mt-5 space-y-3">
					<?php foreach ( $lrk_nav as $lrk_item ) : ?>
						<li><a class="text-[0.9rem] text-ivory-100/70 transition-colors hover:text-gold-300" href="<?php echo esc_url( $lrk_item['href'] ); ?>"><?php echo esc_html( $lrk_item['label'] ); ?></a></li>
					<?php endforeach; ?>
				</ul>
			</div>

			<div class="lg:col-span-3">
				<h2 class="font-display text-[0.68rem] font-extrabold uppercase tracking-[0.22em] text-gold-400">Catalogue categories</h2>
				<ul class="mt-5 grid grid-cols-1 gap-x-4 gap-y-3 sm:grid-cols-2 lg:grid-cols-1">
					<?php foreach ( array_slice( $lrk_cats, 0, 7 ) as $lrk_cat ) : ?>
						<li><a class="text-[0.9rem] text-ivory-100/70 transition-colors hover:text-gold-300" href="<?php echo esc_url( lrk_category_url( $lrk_cat['slug'] ) ); ?>"><?php echo esc_html( $lrk_cat['name'] ); ?></a></li>
					<?php endforeach; ?>
				</ul>
				<a class="mt-5 inline-flex items-center gap-1.5 font-display text-[0.78rem] font-bold text-gold-300 transition-colors hover:text-gold-200" href="<?php echo esc_url( lrk_page_url( 'catalogue' ) ); ?>">View all <?php echo esc_html( (string) $lrk_cat_total ); ?> categories<?php echo lrk_icon( 'arrow-up-right', 'h-3.5 w-3.5' ); ?></a>
			</div>

			<div class="lg:col-span-3">
				<h2 class="font-display text-[0.68rem] font-extrabold uppercase tracking-[0.22em] text-gold-400">Visit the store</h2>
				<address class="mt-5 space-y-3.5 not-italic">
					<p class="flex items-start gap-3 text-[0.9rem] leading-relaxed text-ivory-100/70">
						<?php echo lrk_icon( 'map-pin', 'mt-0.5 h-4 w-4 shrink-0 text-gold-400' ); ?>
						<span><?php echo esc_html( lrk_address_line( false ) ); ?></span>
					</p>
					<p class="flex items-start gap-3 text-[0.9rem] leading-relaxed text-ivory-100/70">
						<?php echo lrk_icon( 'clock', 'mt-0.5 h-4 w-4 shrink-0 text-gold-400' ); ?>
						<span><?php echo esc_html( lrk_setting( 'hours_display' ) ); ?><span class="block text-[0.8rem] text-ivory-100/45"><?php echo esc_html( lrk_setting( 'hours_note' ) ); ?></span></span>
					</p>
					<p class="flex items-start gap-3 text-[0.9rem] leading-relaxed text-ivory-100/70">
						<?php echo lrk_icon( 'phone', 'mt-0.5 h-4 w-4 shrink-0 text-gold-400' ); ?>
						<span class="flex flex-col gap-1">
							<a href="<?php echo esc_url( lrk_tel_href( $lrk_primary['tel'] ) ); ?>" class="transition-colors hover:text-gold-300"><?php echo esc_html( $lrk_primary['label'] ); ?></a>
							<a href="<?php echo esc_url( lrk_tel_href( $lrk_secondary['tel'] ) ); ?>" class="transition-colors hover:text-gold-300"><?php echo esc_html( $lrk_secondary['label'] ); ?></a>
						</span>
					</p>
					<p class="flex items-start gap-3 text-[0.9rem] leading-relaxed text-ivory-100/70">
						<?php echo lrk_icon( 'mail', 'mt-0.5 h-4 w-4 shrink-0 text-gold-400' ); ?>
						<a href="<?php echo esc_url( lrk_mailto( 'Enquiry — LRK Acupressure Healthcare Systems' ) ); ?>" class="break-all transition-colors hover:text-gold-300"><?php echo esc_html( lrk_setting( 'email' ) ); ?></a>
					</p>
				</address>
				<a href="<?php echo esc_url( lrk_setting( 'directions_url' ) ); ?>" target="_blank" rel="noopener noreferrer" class="btn btn-outline-light btn-sm mt-5">
					<?php echo lrk_icon( 'map-pin', 'h-3.5 w-3.5' ); ?>Open in Google Maps
				</a>
			</div>
		</div>

		<div class="mt-14 border-t border-ivory-100/10 pt-8">
			<div class="flex flex-col gap-5 lg:flex-row lg:items-start lg:justify-between">
				<div class="flex flex-wrap gap-x-6 gap-y-2.5">
					<?php foreach ( $lrk_policies as $lrk_pol ) : ?>
						<a class="inline-flex items-center gap-1.5 text-[0.82rem] text-ivory-100/60 transition-colors hover:text-gold-300" href="<?php echo esc_url( lrk_page_url( $lrk_pol['slug'] ) ); ?>"><?php echo esc_html( $lrk_pol['label'] ); ?><?php if ( lrk_policy_pending_by_slug( $lrk_pol['slug'] ) ) : ?><span class="rounded-full border border-gold-400/25 px-1.5 py-px text-[0.55rem] font-semibold uppercase tracking-[0.1em] text-gold-300/80">Pending</span><?php endif; ?></a>
					<?php endforeach; ?>
				</div>
				<p class="max-w-md text-[0.78rem] leading-relaxed text-ivory-100/45 lg:text-right"><?php if ( lrk_any_policy_pending() ) : ?>Policy information will be updated before online checkout. <?php endif; ?>Online checkout is not live yet. Cash on Delivery is not available.</p>
			</div>
			<div class="mt-7 flex flex-col gap-3 border-t border-ivory-100/10 pt-6 text-[0.76rem] leading-relaxed text-ivory-100/40 md:flex-row md:items-center md:justify-between">
				<p>© <?php echo esc_html( gmdate( 'Y' ) ); ?> <?php echo esc_html( lrk_setting( 'business_name' ) ); ?>. Wholesaler, distributor and retailer — not a manufacturer.</p>
				<p class="max-w-xl md:text-right">Product information is for general identification and enquiry only and is not medical advice.</p>
			</div>
		</div>
	</div>
</footer>

<?php
/* Search dialog (opened by header search button, Ctrl/Cmd+K). Populated by lrk.js. */
?>
<div data-lrk-search hidden class="fixed inset-0 z-[95] flex items-start justify-center px-3 pt-[8vh] sm:px-6 sm:pt-[11vh]">
	<button type="button" data-lrk-search-backdrop aria-label="Close search" tabindex="-1" class="absolute inset-0 cursor-default bg-forest-950/75 backdrop-blur-[6px] animate-fade-in"></button>
	<div data-lrk-search-panel role="dialog" aria-modal="true" aria-label="Search the LRK product catalogue" class="relative flex max-h-[82vh] w-full max-w-2xl flex-col overflow-hidden rounded-[1.75rem] border border-gold-400/25 bg-ivory-50 shadow-[0_40px_100px_-30px_rgba(0,0,0,0.65)] animate-rise">
		<div class="flex items-center gap-3 border-b border-line px-4 py-3.5 sm:px-6">
			<?php echo lrk_icon( 'search', 'h-5 w-5 shrink-0 text-emerald-700' ); ?>
			<input data-lrk-search-input type="search" aria-label="Search products by name, catalogue code or category" aria-controls="search-results" autocomplete="off" spellcheck="false" placeholder="Search products, codes or categories…" class="h-11 min-w-0 flex-1 bg-transparent text-[1rem] font-medium text-forest-900 outline-none placeholder:text-ink-400 [&::-webkit-search-cancel-button]:hidden"/>
			<button type="button" data-lrk-search-clear hidden class="rounded-full px-2.5 py-1 font-display text-[0.68rem] font-bold uppercase tracking-[0.14em] text-ink-500 transition-colors hover:bg-ivory-200 hover:text-forest-900">Clear</button>
			<button type="button" data-lrk-search-close aria-label="Close search" class="flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-line bg-ivory-100 text-ink-700 transition-colors hover:border-gold-400 hover:text-forest-900"><?php echo lrk_icon( 'x', 'h-4 w-4' ); ?></button>
		</div>
		<div id="search-results" data-lrk-search-results class="min-h-0 flex-1 overflow-y-auto px-3 py-3 sm:px-4"></div>
		<div class="flex items-center justify-between gap-3 border-t border-line bg-ivory-100/70 px-4 py-3 sm:px-6">
			<p class="hidden items-center gap-2 text-[0.72rem] text-ink-500 sm:flex">
				<kbd class="rounded-md border border-line bg-ivory-50 px-1.5 py-0.5 font-sans text-[0.65rem] font-semibold text-ink-600">↑↓</kbd> to move
				<kbd class="ml-1 rounded-md border border-line bg-ivory-50 px-1.5 py-0.5 font-sans text-[0.65rem] font-semibold text-ink-600">Enter</kbd> to open
			</p>
			<button type="button" data-lrk-search-seeall class="btn btn-primary btn-sm ml-auto"><span data-lrk-search-seeall-label>Browse catalogue</span><?php echo lrk_icon( 'arrow-right', 'h-4 w-4' ); ?></button>
		</div>
	</div>
</div>

<?php
/* Mobile navigation drawer (rendered server-side, toggled by lrk.js). */
?>
<div data-lrk-drawer hidden class="fixed inset-0 z-[90] lg:hidden">
	<button type="button" data-lrk-drawer-backdrop aria-label="Close site menu" tabindex="-1" class="absolute inset-0 cursor-default bg-forest-950/75 backdrop-blur-[6px] animate-fade-in"></button>
	<div id="mobile-menu" data-lrk-drawer-panel role="dialog" aria-modal="true" aria-label="Site menu" class="absolute right-0 top-0 flex h-[100dvh] w-[min(23.5rem,92vw)] flex-col overflow-y-auto border-l border-gold-400/20 bg-ivory-100 shadow-[-30px_0_80px_-20px_rgba(0,0,0,0.5)] animate-drawer">
		<div class="flex items-center justify-between border-b border-line px-5 py-4">
			<a class="group inline-flex items-center gap-3 rounded-full focus-visible:outline-offset-4" href="<?php echo esc_url( $lrk_home ); ?>" aria-label="<?php echo esc_attr( lrk_setting( 'business_name' ) . ' — Home' ); ?>">
				<span class="relative h-11 w-11 shrink-0 overflow-hidden rounded-full ring-2 ring-gold-500/60">
					<img alt="" width="88" height="88" decoding="async" class="h-full w-full scale-[1.04] object-cover" style="color:transparent" src="<?php echo esc_url( $lrk_assets . '/brand/lrk-logo-mark-256.png' ); ?>"/>
				</span>
				<span class="flex flex-col leading-none">
					<span class="font-display text-[1.05rem] font-extrabold tracking-[0.08em] text-forest-900"><?php echo esc_html( lrk_setting( 'short_name', 'LRK' ) ); ?></span>
					<span class="mt-1 font-display text-[0.56rem] font-bold uppercase tracking-[0.19em] text-gold-700">Acupressure Healthcare</span>
				</span>
			</a>
			<button type="button" data-lrk-drawer-close aria-label="Close site menu" class="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-full border border-line bg-ivory-50 text-forest-900 transition-colors hover:border-gold-400"><?php echo lrk_icon( 'x', 'h-5 w-5' ); ?></button>
		</div>

		<nav aria-label="Mobile" class="px-5 py-5">
			<p class="eyebrow eyebrow-plain text-[0.62rem]">Menu</p>
			<ul class="mt-4 space-y-1">
				<?php foreach ( $lrk_nav as $lrk_i => $lrk_item ) : $lrk_active = lrk_nav_active( $lrk_item['path'] ); ?>
					<li>
						<a href="<?php echo esc_url( $lrk_item['href'] ); ?>"<?php echo $lrk_active ? ' aria-current="page"' : ''; ?> class="flex items-center justify-between rounded-2xl px-4 py-3.5 font-display text-[1.05rem] font-bold tracking-[-0.015em] transition-colors <?php echo $lrk_active ? 'bg-emerald-800 text-ivory-50' : 'text-forest-900 hover:bg-ivory-200'; ?>">
							<span class="flex items-baseline gap-3">
								<span class="font-sans text-[0.66rem] font-semibold tracking-[0.14em] <?php echo $lrk_active ? 'text-gold-300' : 'text-gold-600'; ?>"><?php echo esc_html( sprintf( '%02d', $lrk_i + 1 ) ); ?></span>
								<?php echo esc_html( $lrk_item['label'] ); ?>
							</span>
							<?php echo lrk_icon( 'arrow-right', 'h-4 w-4 ' . ( $lrk_active ? 'text-gold-300' : 'text-ink-400' ) ); ?>
						</a>
					</li>
				<?php endforeach; ?>
			</ul>
		</nav>

		<div class="space-y-2.5 px-5">
			<a href="<?php echo esc_url( lrk_page_url( 'catalogue' ) ); ?>" class="btn btn-gold w-full">Browse Product Catalogue<?php echo lrk_icon( 'arrow-right', 'h-4 w-4' ); ?></a>
			<?php echo lrk_wa_button( lrk_wa_general(), 'Enquire on WhatsApp', 'whatsapp', '', 'w-full' ); ?>
		</div>

		<div class="mt-6 border-t border-line px-5 py-6">
			<div class="space-y-3 text-[0.84rem] leading-relaxed text-ink-600">
				<a href="<?php echo esc_url( lrk_tel_href( $lrk_primary['tel'] ) ); ?>" class="flex items-start gap-3 font-medium text-forest-900">
					<?php echo lrk_icon( 'phone', 'mt-0.5 h-4 w-4 shrink-0 text-gold-600' ); ?><?php echo esc_html( $lrk_primary['label'] ); ?>
				</a>
				<p class="flex items-start gap-3">
					<?php echo lrk_icon( 'map-pin', 'mt-0.5 h-4 w-4 shrink-0 text-gold-600' ); ?>
					<span><?php echo esc_html( lrk_address_line( false ) ); ?></span>
				</p>
				<p class="flex items-start gap-3">
					<?php echo lrk_icon( 'clock', 'mt-0.5 h-4 w-4 shrink-0 text-gold-600' ); ?>
					<span><?php echo esc_html( lrk_setting( 'hours_display' ) . ' · ' . lrk_setting( 'hours_note' ) ); ?></span>
				</p>
			</div>
			<div class="mt-5 flex items-center gap-2">
				<a href="<?php echo esc_url( lrk_setting( 'instagram_url' ) ); ?>" target="_blank" rel="noopener noreferrer" aria-label="<?php echo esc_attr( 'LRK on Instagram (' . lrk_setting( 'instagram_handle' ) . ')' ); ?>" class="inline-flex h-11 w-11 items-center justify-center rounded-full border border-line bg-ivory-50 text-forest-900 transition-colors hover:border-gold-400"><?php echo lrk_instagram_icon( 'h-[1.15rem] w-[1.15rem]' ); ?></a>
				<a href="<?php echo esc_url( lrk_wa_general() ); ?>" target="_blank" rel="noopener noreferrer" aria-label="Message LRK on WhatsApp" class="inline-flex h-11 w-11 items-center justify-center rounded-full border border-line bg-ivory-50 text-forest-900 transition-colors hover:border-gold-400"><?php echo lrk_whatsapp_icon( 'h-[1.15rem] w-[1.15rem]' ); ?></a>
			</div>
		</div>
	</div>
</div>

<?php lrk_handoff_template(); ?>
<?php wp_footer(); ?>
</body>
</html>
