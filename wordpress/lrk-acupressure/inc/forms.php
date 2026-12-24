<?php
/**
 * Enquiry form markup (WhatsApp hand-off mode — no server-side submission) and the
 * shared "Your message is ready" hand-off panel template cloned by assets/js/lrk.js.
 */
if ( ! defined( 'ABSPATH' ) ) { exit; }

/**
 * Enquiry / product enquiry card. Mirrors EnquiryForm.tsx.
 * Args: form_id, product (array{name,code}|null), default_subject, initial_message, title, description, eyebrow.
 */
function lrk_enquiry_form_card( $args = array() ) {
	$a = wp_parse_args( $args, array(
		'form_id'         => 'enquiry',
		'product'         => null,
		'default_subject' => 'general',
		'initial_message' => '',
		'title'           => 'Send an enquiry',
		'description'     => 'Share a few details and our team will help with current price, availability and delivery. Fields marked * are required.',
		'eyebrow'         => 'Enquiry form',
	) );
	$product = $a['product'];
	$fid     = $a['form_id'];
	$subjects = lrk_enquiry_subjects();
	$default_subject = $product ? 'product' : ( isset( $subjects[ $a['default_subject'] ] ) ? $a['default_subject'] : 'general' );
	$initial = mb_substr( (string) $a['initial_message'], 0, 1500 );
	ob_start();
	?>
<div class="card-surface p-6 sm:p-8">
	<div class="flex items-start justify-between gap-4">
		<div>
			<p class="eyebrow eyebrow-plain text-[0.64rem]"><?php echo esc_html( $a['eyebrow'] ); ?></p>
			<h3 class="mt-2.5 font-display text-[1.55rem] font-bold leading-tight tracking-[-0.025em] text-forest-900"><?php echo esc_html( $a['title'] ); ?></h3>
			<p class="mt-2.5 max-w-xl text-[0.9rem] leading-relaxed text-ink-600"><?php echo esc_html( $a['description'] ); ?></p>
		</div>
	</div>
	<form noValidate data-lrk-form="enquiry" data-form-id="<?php echo esc_attr( $fid ); ?>" class="mt-7" aria-describedby="<?php echo esc_attr( $fid ); ?>-form-note" data-product-name="<?php echo $product ? esc_attr( $product['name'] ) : ''; ?>" data-product-code="<?php echo $product ? esc_attr( $product['code'] ) : ''; ?>">
		<?php if ( $product ) : ?>
			<div class="mb-6 flex flex-wrap items-center gap-x-3 gap-y-1.5 rounded-2xl border border-gold-400/50 bg-gold-100/50 px-4 py-3.5">
				<span class="font-display text-[0.64rem] font-extrabold uppercase tracking-[0.18em] text-gold-700">Enquiring about</span>
				<span class="font-display text-[0.92rem] font-bold text-forest-900"><?php echo esc_html( $product['name'] ); ?></span>
				<?php if ( ! empty( $product['code'] ) ) : ?>
					<span class="rounded-full border border-line-strong bg-ivory-50 px-2.5 py-0.5 text-[0.7rem] font-semibold text-ink-600">Code <?php echo esc_html( $product['code'] ); ?></span>
				<?php endif; ?>
			</div>
		<?php endif; ?>
		<div class="absolute -left-[9999px] top-auto h-px w-px overflow-hidden" aria-hidden="true">
			<label for="<?php echo esc_attr( $fid ); ?>-website">Leave this field empty</label>
			<input id="<?php echo esc_attr( $fid ); ?>-website" type="text" tabindex="-1" autocomplete="off" name="website" value=""/>
		</div>
		<div class="grid gap-5 sm:grid-cols-2">
			<div>
				<label for="<?php echo esc_attr( $fid ); ?>-name" class="field-label"><span>Full name <span class="text-gold-700">*</span></span></label>
				<input id="<?php echo esc_attr( $fid ); ?>-name" type="text" autocomplete="name" maxlength="80" placeholder="<?php echo $product ? 'e.g. Priya Sharma' : 'e.g. Priya Sharma'; ?>" aria-required="true" class="field-input" name="name" value=""/>
			</div>
			<div>
				<label for="<?php echo esc_attr( $fid ); ?>-phone" class="field-label"><span>Phone / WhatsApp <span class="text-gold-700">*</span></span></label>
				<input id="<?php echo esc_attr( $fid ); ?>-phone" type="tel" inputmode="tel" autocomplete="tel" placeholder="e.g. 90325 19502 or +91 90325 19502" aria-required="true" aria-describedby="<?php echo esc_attr( $fid ); ?>-phone-hint" class="field-input" name="phone" value=""/>
				<p id="<?php echo esc_attr( $fid ); ?>-phone-hint" class="field-hint">We use this only to respond to your enquiry.</p>
			</div>
			<div>
				<label for="<?php echo esc_attr( $fid ); ?>-email" class="field-label"><span>Email</span><span class="optional">Optional</span></label>
				<input id="<?php echo esc_attr( $fid ); ?>-email" type="email" inputmode="email" autocomplete="email" maxlength="120" placeholder="you@example.com" class="field-input" name="email" value=""/>
			</div>
			<div>
				<?php if ( $product ) : ?>
					<span class="field-label"><span>Subject</span></span>
					<div class="flex min-h-12 items-center rounded-[0.9rem] border border-line bg-ivory-100/70 px-3.5 text-[0.9rem] font-medium text-ink-700">Product enquiry</div>
					<input type="hidden" name="subject" value="product"/>
				<?php else : ?>
					<label for="<?php echo esc_attr( $fid ); ?>-subject" class="field-label"><span>What is this about? <span class="text-gold-700">*</span></span></label>
					<select id="<?php echo esc_attr( $fid ); ?>-subject" name="subject" aria-required="true" class="field-input">
						<?php foreach ( $subjects as $value => $label ) : ?>
							<option value="<?php echo esc_attr( $value ); ?>" <?php selected( $default_subject, $value ); ?>><?php echo esc_html( $label ); ?></option>
						<?php endforeach; ?>
					</select>
				<?php endif; ?>
			</div>
			<div class="sm:col-span-2">
				<label for="<?php echo esc_attr( $fid ); ?>-message" class="field-label">
					<span>Your message <span class="text-gold-700">*</span></span>
					<span class="optional tabular-nums" data-lrk-count="message" data-max="1500"><?php echo esc_html( mb_strlen( $initial ) ); ?>/1500</span>
				</label>
				<textarea id="<?php echo esc_attr( $fid ); ?>-message" name="message" rows="4" maxlength="1700" placeholder="<?php echo $product ? 'Tell us the quantity you need, your delivery PIN code if you are in Hyderabad, or any questions about this product.' : 'Tell us which products or catalogue codes you are interested in, the quantity, and your location.'; ?>" aria-required="true" class="field-input"><?php echo esc_textarea( $initial ); ?></textarea>
			</div>
		</div>
		<div class="mt-6 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
			<p id="<?php echo esc_attr( $fid ); ?>-form-note" class="max-w-md text-[0.8rem] leading-relaxed text-ink-500">This form does not send anything on its own. On the next step you can open WhatsApp with your message ready to review and send yourself.</p>
			<button type="submit" class="btn btn-primary btn-lg shrink-0">Prepare my enquiry<?php echo lrk_icon( 'send', 'h-4 w-4' ); ?></button>
		</div>
	</form>
</div>
	<?php
	return trim( ob_get_clean() );
}

/** Wholesale / bulk enquiry form card. Mirrors WholesaleForm.tsx markup. */
function lrk_wholesale_form_card() {
	$buyers = lrk_buyer_types();
	ob_start();
	?>
<div class="card-surface p-6 sm:p-8">
	<p class="eyebrow eyebrow-plain text-[0.64rem]">Wholesale enquiry</p>
	<h3 class="mt-2.5 font-display text-[1.55rem] font-bold leading-tight tracking-[-0.025em] text-forest-900">Tell us what you need</h3>
	<p class="mt-2.5 max-w-xl text-[0.9rem] leading-relaxed text-ink-600">Share your product list with catalogue codes where possible, along with an idea of quantities. Our team will confirm current pricing and availability. Fields marked * are required.</p>
	<form novalidate data-lrk-form="wholesale" data-form-id="wholesale" class="mt-7" aria-describedby="wholesale-form-note">
		<div class="absolute -left-[9999px] top-auto h-px w-px overflow-hidden" aria-hidden="true">
			<label for="wholesale-website">Leave this field empty</label>
			<input id="wholesale-website" type="text" tabindex="-1" autocomplete="off" name="website" value=""/>
		</div>
		<div class="grid gap-5 sm:grid-cols-2">
			<div>
				<label for="wholesale-name" class="field-label"><span>Full name <span class="text-gold-700">*</span></span></label>
				<input id="wholesale-name" type="text" autocomplete="name" maxlength="80" placeholder="Your name" aria-required="true" class="field-input" name="name" value=""/>
			</div>
			<div>
				<label for="wholesale-business" class="field-label"><span>Business / clinic name</span><span class="optional">Optional</span></label>
				<input id="wholesale-business" type="text" autocomplete="organization" maxlength="120" placeholder="e.g. Sanjeevani Therapy Centre" class="field-input" name="businessName" value=""/>
			</div>
			<div>
				<label for="wholesale-phone" class="field-label"><span>Phone / WhatsApp <span class="text-gold-700">*</span></span></label>
				<input id="wholesale-phone" type="tel" inputmode="tel" autocomplete="tel" placeholder="e.g. +91 90325 19502" aria-required="true" class="field-input" name="phone" value=""/>
			</div>
			<div>
				<label for="wholesale-email" class="field-label"><span>Email</span><span class="optional">Optional</span></label>
				<input id="wholesale-email" type="email" inputmode="email" autocomplete="email" maxlength="120" placeholder="you@example.com" class="field-input" name="email" value=""/>
			</div>
			<div>
				<label for="wholesale-buyer-type" class="field-label"><span>You are a <span class="text-gold-700">*</span></span></label>
				<select id="wholesale-buyer-type" name="buyerType" aria-required="true" class="field-input">
					<option value="">Select buyer type</option>
					<?php foreach ( $buyers as $b ) : ?>
						<option value="<?php echo esc_attr( $b ); ?>"><?php echo esc_html( $b ); ?></option>
					<?php endforeach; ?>
				</select>
			</div>
			<div>
				<label for="wholesale-city" class="field-label"><span>City / town <span class="text-gold-700">*</span></span></label>
				<input id="wholesale-city" type="text" autocomplete="address-level2" maxlength="80" placeholder="e.g. Hyderabad" aria-required="true" class="field-input" name="city" value=""/>
			</div>
			<div class="sm:col-span-2 sm:max-w-[calc(50%-0.625rem)]">
				<label for="wholesale-state" class="field-label"><span>State</span><span class="optional">Optional</span></label>
				<input id="wholesale-state" type="text" autocomplete="address-level1" maxlength="80" placeholder="e.g. Telangana" class="field-input" name="state" value=""/>
			</div>
			<div class="sm:col-span-2">
				<label for="wholesale-products" class="field-label">
					<span>Products, catalogue codes or categories <span class="text-gold-700">*</span></span>
					<span class="optional tabular-nums" data-lrk-count="products" data-max="2000">0/2000</span>
				</label>
				<textarea id="wholesale-products" name="products" rows="4" placeholder="e.g.&#10;2 × Vacuum Cupping Set of 6 – Loose (CL6)&#10;10 × Acupressure Slipper – Unisex (179)&#10;5 × LRK TENS 8 Channel Electro Stimulator (409)" aria-required="true" aria-describedby="wholesale-products-hint" class="field-input"></textarea>
				<p id="wholesale-products-hint" class="field-hint">One product per line with an approximate quantity works best. Catalogue codes are printed on each product page.</p>
			</div>
			<div class="sm:col-span-2">
				<label for="wholesale-message" class="field-label"><span>Anything else we should know?</span><span class="optional">Optional</span></label>
				<textarea id="wholesale-message" name="message" rows="3" placeholder="Preferred delivery timeline, whether you are restocking or starting a new range, questions about models — anything that helps us guide you." class="field-input"></textarea>
			</div>
		</div>
		<div class="mt-6 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
			<p id="wholesale-form-note" class="max-w-md text-[0.8rem] leading-relaxed text-ink-500">This form does not send anything on its own. On the next step you can open WhatsApp with your enquiry ready to review and send yourself.</p>
			<button type="submit" class="btn btn-primary btn-lg shrink-0">Prepare wholesale enquiry<?php echo lrk_icon( 'send', 'h-4 w-4' ); ?></button>
		</div>
	</form>
</div>
	<?php
	return trim( ob_get_clean() );
}

/** Hidden template cloned by JS when a form passes validation. */
function lrk_handoff_template() {
	?>
<template id="lrk-handoff-template">
	<div role="status" aria-live="polite" class="relative overflow-hidden rounded-[1.5rem] border border-gold-400/60 bg-gradient-to-b from-gold-100/70 via-ivory-50 to-ivory-50 p-6 shadow-soft sm:p-8">
		<div aria-hidden="true" class="absolute inset-x-0 top-0 h-1 bg-gradient-to-r from-emerald-800 via-gold-400 to-emerald-800"></div>
		<div class="flex items-start gap-4">
			<span class="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-emerald-800 text-gold-300"><?php echo lrk_icon( 'shield-alert', 'h-5 w-5' ); ?></span>
			<div>
				<p class="eyebrow eyebrow-plain text-[0.64rem]">One more step</p>
				<h3 class="mt-2 font-display text-[1.35rem] font-bold leading-tight tracking-[-0.02em] text-forest-900 sm:text-[1.5rem]">Your message is ready — it has not been sent yet.</h3>
				<p class="mt-2.5 max-w-xl text-[0.9rem] leading-relaxed text-ink-700">Tap <strong class="font-semibold text-forest-900">Open WhatsApp with this message</strong>, check the prepared text in WhatsApp and press <strong class="font-semibold text-forest-900">Send</strong>. Nothing leaves this page until you send it in WhatsApp.</p>
			</div>
		</div>
		<div class="mt-6 rounded-2xl border border-line bg-white/80 p-4 sm:p-5">
			<p class="font-display text-[0.62rem] font-extrabold uppercase tracking-[0.2em] text-gold-700">Your prepared message</p>
			<p class="mt-3 whitespace-pre-wrap break-words text-[0.86rem] leading-relaxed text-ink-800" data-handoff-message></p>
		</div>
		<div class="mt-6 flex flex-wrap items-center gap-2.5">
			<a href="#" target="_blank" rel="noopener noreferrer" class="btn btn-whatsapp btn-lg" data-handoff-whatsapp><?php echo lrk_whatsapp_icon( 'h-[1.2rem] w-[1.2rem]' ); ?>Open WhatsApp with this message<?php echo lrk_icon( 'arrow-up-right', 'h-4 w-4' ); ?></a>
			<button type="button" class="btn btn-light" data-handoff-copy><?php echo lrk_icon( 'copy', 'h-4 w-4' ); ?><span data-handoff-copy-label>Copy message</span></button>
			<a href="#" class="btn btn-light" data-handoff-email><?php echo lrk_icon( 'mail', 'h-4 w-4' ); ?>Open as email instead</a>
			<button type="button" class="btn btn-outline-dark" data-handoff-edit><?php echo lrk_icon( 'pencil-line', 'h-4 w-4' ); ?>Edit my details</button>
		</div>
		<p class="mt-3 hidden text-[0.8rem] text-danger" role="alert" data-handoff-copy-error>Copying is not available in this browser. Please select the message text above and copy it manually.</p>
		<p class="mt-4 text-[0.78rem] leading-relaxed text-ink-500" data-handoff-footnote>This form is not connected to a message server, so nothing was transmitted by this website. If WhatsApp does not open, call or email us using the details on the Contact page.</p>
	</div>
</template>
	<?php
}
