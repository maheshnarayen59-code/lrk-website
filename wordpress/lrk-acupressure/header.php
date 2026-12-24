<?php
/**
 * Site header: announcement marquee, sticky navigation and the sample-pricing
 * preview notice. Mirrors Header.tsx + AnnouncementBar.tsx + PricingPreviewBar.tsx.
 */
if ( ! defined( 'ABSPATH' ) ) { exit; }
$lrk_nav       = lrk_nav_items();
$lrk_announce  = lrk_announcement_items();
$lrk_primary   = lrk_primary_phone();
$lrk_assets    = get_template_directory_uri() . '/assets/images';
?><!doctype html>
<html <?php language_attributes(); ?>>
<head>
<meta charset="<?php bloginfo( 'charset' ); ?>">
<meta name="viewport" content="width=device-width, initial-scale=1">
<?php wp_head(); ?>
</head>
<body <?php body_class(); ?>>
<?php wp_body_open(); ?>
<div hidden></div>
<a href="#main-content" class="skip-link">Skip to main content</a>

<div class="relative overflow-hidden border-b border-gold-400/15 bg-forest-950 text-gold-200">
	<p class="sr-only"><?php echo esc_html( implode( '. ', $lrk_announce ) . '. ' . lrk_setting( 'hours_note' ) ); ?></p>
	<div class="marquee flex h-9 items-center overflow-hidden" aria-hidden="true">
		<div class="marquee-track">
			<?php for ( $lrk_g = 0; $lrk_g < 4; $lrk_g++ ) : ?>
				<div class="flex shrink-0 items-center">
					<?php
					$lrk_last = count( $lrk_announce ) - 1;
					foreach ( $lrk_announce as $lrk_i => $lrk_item ) :
						?>
						<span class="flex shrink-0 items-center gap-8 whitespace-nowrap px-8 font-display text-[0.62rem] font-bold uppercase tracking-[0.2em] text-gold-200/90">
							<span><?php echo esc_html( $lrk_item ); ?></span>
							<?php if ( $lrk_i === $lrk_last ) : ?><span class="text-[0.5rem] text-gold-400/60">◆</span><?php endif; ?>
						</span>
					<?php endforeach; ?>
				</div>
			<?php endfor; ?>
		</div>
	</div>
</div>

<header data-lrk-header class="sticky site-header-sticky top-0 z-50 border-b transition-[background-color,border-color,box-shadow] duration-300 border-line/60 bg-ivory-100/84 backdrop-blur-xl">
	<div class="container-lrk flex h-[4.5rem] items-center justify-between gap-3 lg:h-20">
		<a aria-label="<?php echo esc_attr( lrk_setting( 'business_name' ) . ' — Home' ); ?>" class="group inline-flex items-center gap-3 rounded-full focus-visible:outline-offset-4" href="<?php echo esc_url( home_url( '/' ) ); ?>">
			<span class="relative h-11 w-11 shrink-0 overflow-hidden rounded-full ring-2 transition-transform duration-300 group-hover:scale-[1.04] ring-gold-500/60">
				<img alt="" width="88" height="88" decoding="async" class="h-full w-full scale-[1.04] object-cover" style="color:transparent" src="<?php echo esc_url( $lrk_assets . '/brand/lrk-logo-mark-256.png' ); ?>"/>
			</span>
			<span class="flex flex-col leading-none">
				<span class="font-display text-[1.15rem] font-extrabold tracking-[0.08em] text-forest-900"><?php echo esc_html( lrk_setting( 'short_name', 'LRK' ) ); ?></span>
				<span class="mt-1 font-display text-[0.6rem] font-bold uppercase tracking-[0.19em] text-gold-700">Acupressure Healthcare</span>
				<span class="mt-0.5 font-display text-[0.55rem] font-semibold uppercase tracking-[0.32em] text-ink-500">Systems · Hyderabad</span>
			</span>
		</a>

		<nav aria-label="Primary" class="hidden items-center gap-0.5 lg:flex">
			<?php foreach ( $lrk_nav as $lrk_item ) : $lrk_active = lrk_nav_active( $lrk_item['path'] ); ?>
				<a <?php echo $lrk_active ? 'aria-current="page"' : ''; ?> class="relative rounded-full px-4 py-2.5 font-display text-[0.84rem] font-bold tracking-[-0.005em] transition-colors duration-200 <?php echo $lrk_active ? 'bg-sage-100 text-forest-900' : 'text-ink-600 hover:bg-ivory-200/80 hover:text-forest-900'; ?>" href="<?php echo esc_url( $lrk_item['href'] ); ?>"><?php echo esc_html( $lrk_item['label'] ); ?><?php if ( $lrk_active ) : ?><span aria-hidden="true" class="absolute bottom-1 left-1/2 h-1 w-1 -translate-x-1/2 rounded-full bg-gold-500"></span><?php endif; ?></a>
			<?php endforeach; ?>
		</nav>

		<div class="flex items-center gap-1.5 sm:gap-2">
			<button type="button" data-lrk-search-open aria-label="Search the product catalogue" aria-haspopup="dialog" aria-keyshortcuts="Control+K Meta+K" class="inline-flex h-11 min-w-11 items-center justify-center gap-2 rounded-full border border-line bg-ivory-50 px-3 text-ink-700 transition-colors duration-200 hover:border-gold-400 hover:text-forest-900 xl:px-4">
				<?php echo lrk_icon( 'search', 'h-4 w-4' ); ?>
				<span class="hidden font-display text-[0.8rem] font-bold xl:inline">Search</span>
				<kbd class="ml-1 hidden rounded-md border border-line bg-ivory-100 px-1.5 py-0.5 font-sans text-[0.62rem] font-semibold text-ink-500 2xl:inline">Ctrl K</kbd>
			</button>

			<?php
			echo lrk_wa_button( // phpcs:ignore WordPress.Security.EscapeOutput
				lrk_wa_general(),
				'Enquire on WhatsApp',
				'primary',
				'sm',
				'hidden md:inline-flex',
				'h-[1.15rem] w-[1.15rem]'
			);
			?>

			<button type="button" data-lrk-menu-open aria-label="Open site menu" aria-expanded="false" aria-controls="mobile-menu" class="inline-flex h-11 w-11 items-center justify-center rounded-full border border-line bg-ivory-50 text-forest-900 transition-colors hover:border-gold-400 lg:hidden">
				<?php echo lrk_icon( 'menu', 'h-5 w-5' ); ?>
			</button>
		</div>
	</div>
</header>

<?php if ( lrk_sample_pricing() ) : ?>
<div role="note" aria-label="Preview pricing notice" class="border-b border-gold-500/40 bg-gold-100" data-lrk-preview-bar>
	<div class="container-lrk flex items-center justify-center gap-2.5 py-2 text-center">
		<span aria-hidden="true" class="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-forest-900 font-display text-[0.68rem] font-extrabold text-gold-300">₹</span>
		<p class="text-[0.74rem] font-medium leading-snug text-forest-950 sm:text-[0.8rem]">
			<strong class="font-display font-extrabold">Preview pricing:</strong> sample MRP and giving prices are shown for layout only — final prices will be confirmed before launch.
		</p>
	</div>
</div>
<?php endif; ?>
