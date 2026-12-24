<?php
/**
 * Reusable presentational components (ported markup from the Next.js site).
 */
if ( ! defined( 'ABSPATH' ) ) { exit; }

/** WhatsApp / arrow CTA button. Variant: gold | whatsapp | primary | outline-light | outline-dark | light. */
function lrk_wa_button( $href, $label, $variant = 'whatsapp', $size = '', $class = '', $icon_class = 'h-[1.15rem] w-[1.15rem]', $attrs = '' ) {
	$variants = array(
		'gold'          => 'btn-gold',
		'whatsapp'      => 'btn-whatsapp',
		'primary'       => 'btn-primary',
		'outline-light' => 'btn-outline-light',
		'outline-dark'  => 'btn-outline-dark',
		'light'         => 'btn-light',
	);
	$sizes = array( 'sm' => 'btn-sm', 'md' => '', 'lg' => 'btn-lg' );
	$cls   = trim( 'btn group ' . ( $variants[ $variant ] ?? 'btn-whatsapp' ) . ' ' . ( $sizes[ $size ] ?? '' ) . ' ' . $class );
	return '<a href="' . esc_url( $href ) . '" target="_blank" rel="noopener noreferrer" class="' . esc_attr( $cls ) . '"' . ( $attrs ? ' ' . $attrs : '' ) . '>'
		. lrk_whatsapp_icon( $icon_class . ' transition-transform duration-300 group-hover:scale-110' )
		. '<span>' . wp_kses_post( $label ) . '</span></a>';
}

/** Product card (matches ProductCard.tsx). Expects lrk_product_ctx() array. */
function lrk_product_card( $p, $extra_class = '' ) {
	$price = $p['price'];
	$cls   = trim( 'group relative h-full overflow-hidden rounded-[1.5rem] border border-line bg-card shadow-card transition-all duration-500 hover:-translate-y-1.5 hover:border-gold-400/80 hover:shadow-lift ' . $extra_class );
	ob_start();
	?>
<article class="<?php echo esc_attr( $cls ); ?>" data-lrk-slug="<?php echo esc_attr( $p['slug'] ); ?>">
	<a class="flex h-full flex-col" href="<?php echo esc_url( $p['url'] ); ?>">
		<div class="media-frame lrk-media-square relative aspect-square overflow-hidden">
			<img alt="<?php echo esc_attr( $p['image_alt'] ); ?>" loading="lazy" decoding="async" class="lrk-studio-img object-cover transition-transform duration-700 ease-out group-hover:scale-[1.05]" style="position:absolute;height:100%;width:100%;left:0;top:0;right:0;bottom:0;color:transparent" src="<?php echo esc_url( $p['image'] ); ?>"/>
			<span class="absolute left-3.5 top-3.5 rounded-full border border-line/80 bg-ivory-50/92 px-2.5 py-1 font-display text-[0.62rem] font-extrabold uppercase tracking-[0.14em] text-forest-800 backdrop-blur"><?php echo $p['code'] ? esc_html( 'Code ' . $p['code'] ) : 'Catalogue item'; ?></span>
			<?php if ( $price && $price['has_discount'] ) : ?>
				<span class="absolute right-3.5 top-3.5 rounded-full bg-forest-900/90 px-2.5 py-1 font-display text-[0.62rem] font-extrabold uppercase tracking-[0.12em] text-gold-300 backdrop-blur"><?php echo esc_html( $price['discount_percent'] . '% off' ); ?></span>
			<?php endif; ?>
			<span aria-hidden="true" class="absolute bottom-3.5 right-3.5 flex h-8 w-8 items-center justify-center rounded-full border border-line/80 bg-ivory-50/92 text-forest-900 opacity-0 backdrop-blur transition-all duration-300 group-hover:opacity-100 group-focus-within:opacity-100"><?php echo lrk_icon( 'arrow-up-right', 'h-3.5 w-3.5' ); ?></span>
		</div>
		<div class="flex flex-1 flex-col p-4 pt-3.5 sm:p-5 sm:pt-4">
			<?php if ( $p['cat_short'] ) : ?>
				<p class="font-display text-[0.62rem] font-extrabold uppercase tracking-[0.2em] text-gold-700"><?php echo esc_html( $p['cat_short'] ); ?></p>
			<?php endif; ?>
			<h3 class="mt-1.5 font-display text-[0.98rem] font-bold leading-snug tracking-[-0.015em] text-forest-900 transition-colors duration-300 group-hover:text-emerald-700 sm:text-[1.02rem]"><?php echo esc_html( $p['name'] ); ?></h3>
			<div class="mt-auto border-t border-line/80 pt-4 [margin-top:auto]">
				<?php if ( $price ) : ?>
					<div class="flex flex-wrap items-baseline gap-x-2 gap-y-1">
						<span class="font-display text-[1.08rem] font-extrabold leading-none tracking-[-0.02em] text-forest-900"><?php echo esc_html( $price['price_label'] ); ?></span>
						<?php if ( $price['has_discount'] ) : ?>
							<span class="text-[0.74rem] font-medium text-ink-500">MRP <span class="line-through decoration-ink-400/80"><?php echo esc_html( $price['mrp_label'] ); ?></span></span>
						<?php endif; ?>
					</div>
					<div class="mt-2 flex flex-wrap items-center justify-between gap-x-2 gap-y-1.5">
						<?php if ( $price['has_discount'] ) : ?>
							<span class="inline-flex items-center rounded-full bg-gold-100 px-2.5 py-1 font-display text-[0.62rem] font-extrabold uppercase tracking-[0.08em] text-gold-700"><?php echo esc_html( $price['discount_percent'] . '% off · Save ' . $price['discount_amount_label'] ); ?></span>
						<?php else : ?>
							<span class="text-[0.68rem] font-medium text-ink-500">MRP <?php echo esc_html( $price['mrp_label'] ); ?></span>
						<?php endif; ?>
						<span class="rounded-full bg-sage-50 px-2.5 py-1 text-[0.68rem] font-semibold text-emerald-700 transition-colors duration-300 group-hover:bg-emerald-800 group-hover:text-gold-200">Enquire</span>
					</div>
					<?php if ( lrk_sample_pricing() ) : ?>
						<p class="mt-1.5 text-[0.62rem] font-semibold uppercase tracking-[0.12em] text-ink-400">Sample price</p>
					<?php endif; ?>
				<?php else : ?>
					<div class="flex items-end justify-between gap-2">
						<div class="min-w-0">
							<p class="font-display text-[0.62rem] font-bold uppercase tracking-[0.16em] text-ink-400">Price</p>
							<p class="mt-0.5 font-display text-[0.86rem] font-extrabold tracking-[-0.01em] text-forest-900">Price on Request</p>
						</div>
						<span class="shrink-0 rounded-full bg-sage-50 px-2.5 py-1 text-[0.68rem] font-semibold text-emerald-700 transition-colors duration-300 group-hover:bg-emerald-800 group-hover:text-gold-200">Enquire</span>
					</div>
				<?php endif; ?>
			</div>
		</div>
	</a>
</article>
	<?php
	return trim( ob_get_clean() );
}

/** Category card (matches CategoryCard.tsx). */
function lrk_category_card( $cat, $index = null, $count = 0, $lowest_price = null ) {
	$has_products = $count > 0;
	$image        = lrk_asset_image( $cat['image'] );
	$alt          = lrk_category_image_alt( $cat );
	$url          = lrk_category_url( $cat['slug'] );
	ob_start();
	?>
<a class="group relative flex h-full flex-col overflow-hidden rounded-[1.6rem] border border-line bg-card shadow-card transition-all duration-500 hover:-translate-y-1.5 hover:border-gold-400/80 hover:shadow-lift" href="<?php echo esc_url( $url ); ?>">
	<div class="media-frame lrk-media-square relative aspect-square overflow-hidden">
		<img alt="<?php echo esc_attr( $alt ); ?>" loading="lazy" decoding="async" class="lrk-studio-img object-cover transition-transform duration-700 ease-out group-hover:scale-[1.05]" style="position:absolute;height:100%;width:100%;left:0;top:0;right:0;bottom:0;color:transparent" src="<?php echo esc_url( $image ); ?>"/>
		<?php if ( null !== $index ) : ?>
			<span class="absolute left-4 top-4 inline-flex h-8 min-w-8 items-center justify-center rounded-full border border-line/80 bg-ivory-50/90 px-2 font-display text-[0.68rem] font-extrabold tracking-[0.14em] text-gold-700 backdrop-blur"><?php echo esc_html( str_pad( (string) ( $index + 1 ), 2, '0', STR_PAD_LEFT ) ); ?></span>
		<?php endif; ?>
		<span class="absolute right-4 top-4 rounded-full px-3 py-1.5 font-display text-[0.62rem] font-extrabold uppercase tracking-[0.16em] backdrop-blur <?php echo $has_products ? 'bg-forest-900/85 text-gold-300' : 'bg-gold-400 text-forest-950'; ?>"><?php echo $has_products ? esc_html( $count . ' ' . ( 1 === $count ? 'product' : 'products' ) ) : 'Range on enquiry'; ?></span>
	</div>
	<div class="flex flex-1 flex-col p-5 pt-4 sm:p-6 sm:pt-5">
		<h3 class="font-display text-[1.1rem] font-bold leading-snug tracking-[-0.02em] text-forest-900 transition-colors duration-300 group-hover:text-emerald-700 sm:text-[1.18rem]"><?php echo esc_html( $cat['name'] ); ?></h3>
		<p class="mt-2 text-[0.875rem] leading-relaxed text-ink-600"><?php echo esc_html( $cat['summary'] ); ?></p>
		<div class="mt-auto flex items-end justify-between gap-3 pt-5">
			<div class="min-w-0">
				<?php if ( null !== $lowest_price ) : ?>
					<p class="font-display text-[0.94rem] font-extrabold tracking-[-0.015em] text-forest-900">From <?php echo esc_html( lrk_format_inr( $lowest_price ) ); ?></p>
				<?php endif; ?>
				<span class="font-display text-[0.72rem] font-bold uppercase tracking-[0.18em] text-gold-700 <?php echo null !== $lowest_price ? 'mt-1 block' : ''; ?>"><?php echo $has_products ? 'Browse range' : 'Enquire about range'; ?></span>
			</div>
			<span aria-hidden="true" class="flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-line bg-ivory-50 text-forest-900 transition-all duration-300 group-hover:border-emerald-800 group-hover:bg-emerald-800 group-hover:text-gold-300"><?php echo lrk_icon( 'arrow-up-right', 'h-4 w-4' ); ?></span>
		</div>
	</div>
</a>
	<?php
	return trim( ob_get_clean() );
}

/** Breadcrumb nav. Items: array of ['name'=>..., 'href'=>...]. */
function lrk_breadcrumbs( $items, $tone = 'dark' ) {
	$light = ( 'light' === $tone );
	ob_start();
	?>
<nav aria-label="Breadcrumb" class="min-w-0">
	<ol class="flex flex-wrap items-center gap-x-1.5 gap-y-1 text-[0.78rem] font-medium <?php echo $light ? 'text-ivory-100/60' : 'text-ink-500'; ?>">
		<li class="flex items-center">
			<a href="<?php echo esc_url( home_url( '/' ) ); ?>" class="inline-flex items-center gap-1 rounded-full px-1.5 py-1 transition-colors <?php echo $light ? 'hover:text-gold-300' : 'hover:text-forest-900'; ?>">
				<?php echo lrk_icon( 'house', 'h-3.5 w-3.5' ); ?>
				<span class="sr-only">Home</span>
			</a>
		</li>
		<?php foreach ( $items as $i => $item ) : $last = ( $i === count( $items ) - 1 ); ?>
			<li class="flex items-center gap-1.5">
				<?php echo lrk_icon( 'chevron-right', 'h-3.5 w-3.5 ' . ( $light ? 'text-ivory-100/30' : 'text-ink-400/70' ) ); ?>
				<?php if ( $last || empty( $item['href'] ) ) : ?>
					<span aria-current="page" class="<?php echo $light ? 'text-ivory-50' : 'text-forest-900'; ?>"><?php echo esc_html( $item['name'] ); ?></span>
				<?php else : ?>
					<a class="rounded-full px-1 py-1 transition-colors <?php echo $light ? 'hover:text-gold-300' : 'hover:text-forest-900'; ?>" href="<?php echo esc_url( $item['href'] ); ?>"><?php echo esc_html( $item['name'] ); ?></a>
				<?php endif; ?>
			</li>
		<?php endforeach; ?>
	</ol>
</nav>
	<?php
	return trim( ob_get_clean() );
}

/** Dark editorial page hero (matches PageHero.tsx). */
function lrk_page_hero( $eyebrow, $title_html, $description, $breadcrumbs, $children_html = '', $aside_html = '' ) {
	ob_start();
	?>
<section class="grain bg-forest-rich relative isolate overflow-hidden text-ivory-50">
	<svg aria-hidden="true" viewBox="0 0 640 640" class="pointer-events-none absolute -right-40 -top-48 h-[36rem] w-[36rem] opacity-[0.22] sm:-right-24 lg:right-[-6rem] lg:h-[44rem] lg:w-[44rem]" fill="none"><circle cx="320" cy="320" r="300" stroke="#D9BD79" stroke-width="1"></circle><circle cx="320" cy="320" r="236" stroke="#D9BD79" stroke-width="1" stroke-dasharray="3 7"></circle><circle cx="320" cy="320" r="170" stroke="#D9BD79" stroke-width="1"></circle><circle cx="320" cy="320" r="104" stroke="#D9BD79" stroke-width="1" stroke-dasharray="2 8"></circle></svg>
	<div class="container-lrk relative py-10 sm:py-14 lg:py-16">
		<?php echo lrk_breadcrumbs( $breadcrumbs, 'light' ); ?>
		<div class="mt-7 grid gap-8 lg:grid-cols-12 lg:items-end lg:gap-10">
			<div class="<?php echo $aside_html ? 'lg:col-span-8' : 'lg:col-span-10'; ?>">
				<p class="eyebrow eyebrow-light"><?php echo esc_html( $eyebrow ); ?></p>
				<h1 class="mt-4 font-display text-[clamp(2.1rem,4.6vw,3.7rem)] font-bold leading-[1.04] tracking-[-0.035em] text-ivory-50"><?php echo wp_kses_post( $title_html ); ?></h1>
				<?php if ( $description ) : ?>
					<p class="mt-5 max-w-2xl text-[1rem] leading-relaxed text-ivory-100/70 sm:text-[1.05rem]"><?php echo wp_kses_post( $description ); ?></p>
				<?php endif; ?>
				<?php if ( $children_html ) : ?>
					<div class="mt-6 flex flex-wrap items-center gap-2.5"><?php echo $children_html; ?></div>
				<?php endif; ?>
			</div>
			<?php if ( $aside_html ) : ?>
				<div class="lg:col-span-4"><?php echo $aside_html; ?></div>
			<?php endif; ?>
		</div>
	</div>
</section>
	<?php
	return trim( ob_get_clean() );
}

/** Rounded deep-emerald CTA band (matches CtaBand.tsx). */
function lrk_cta_band( $eyebrow, $title_html, $description, $buttons_html ) {
	ob_start();
	?>
<div class="container-lrk">
	<div class="grain bg-forest-rich relative isolate overflow-hidden rounded-[2rem] px-6 py-14 text-ivory-50 sm:px-10 sm:py-16 lg:px-16 lg:py-20">
		<svg aria-hidden="true" viewBox="0 0 520 520" class="pointer-events-none absolute -right-24 -top-28 h-[26rem] w-[26rem] opacity-25 sm:right-[-4rem] lg:h-[34rem] lg:w-[34rem]" fill="none"><circle cx="260" cy="260" r="240" stroke="#D9BD79" stroke-width="1"></circle><circle cx="260" cy="260" r="184" stroke="#D9BD79" stroke-width="1" stroke-dasharray="2 8"></circle><circle cx="260" cy="260" r="120" stroke="#D9BD79" stroke-width="1"></circle><circle cx="260" cy="260" r="64" stroke="#D9BD79" stroke-width="1" stroke-dasharray="2 6"></circle></svg>
		<div class="relative max-w-3xl">
			<?php if ( $eyebrow ) : ?><p class="eyebrow eyebrow-light"><?php echo esc_html( $eyebrow ); ?></p><?php endif; ?>
			<h2 class="mt-4 font-display text-[clamp(1.8rem,3.6vw,2.9rem)] font-bold leading-[1.07] tracking-[-0.03em] text-ivory-50"><?php echo wp_kses_post( $title_html ); ?></h2>
			<?php if ( $description ) : ?><p class="mt-4 max-w-2xl text-[0.98rem] leading-relaxed text-ivory-100/70"><?php echo wp_kses_post( $description ); ?></p><?php endif; ?>
			<div class="mt-8 flex flex-col gap-3 sm:flex-row sm:flex-wrap"><?php echo $buttons_html; ?></div>
		</div>
	</div>
</div>
	<?php
	return trim( ob_get_clean() );
}

/** FAQ accordion (native details/summary, first item open). */
function lrk_faq_accordion( $faqs, $name = 'faq' ) {
	ob_start();
	?>
<div class="space-y-3">
	<?php foreach ( $faqs as $i => $faq ) : ?>
		<details name="<?php echo esc_attr( $name ); ?>" <?php echo 0 === $i ? 'open' : ''; ?> class="group rounded-2xl border border-line bg-card px-5 transition-colors duration-300 open:border-gold-400/70 open:bg-ivory-50 hover:border-gold-400/60 sm:px-6">
			<summary class="flex cursor-pointer list-none items-center justify-between gap-4 py-5 text-left font-display text-[1rem] font-bold leading-snug tracking-[-0.01em] text-forest-900 sm:text-[1.05rem]">
				<span><?php echo esc_html( $faq['question'] ); ?></span>
				<span class="flex h-7 w-7 shrink-0 items-center justify-center rounded-full border border-line bg-ivory-50 text-gold-700 transition-transform duration-300 group-open:rotate-45"><?php echo lrk_icon( 'plus', 'h-3.5 w-3.5' ); ?></span>
			</summary>
			<div class="pb-5 pr-2 text-[0.92rem] leading-relaxed text-ink-600"><?php echo wp_kses_post( wpautop( $faq['answer'] ) ); ?></div>
		</details>
	<?php endforeach; ?>
</div>
	<?php
	return trim( ob_get_clean() );
}
