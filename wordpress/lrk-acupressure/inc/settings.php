<?php
/**
 * LRK store settings (Settings → LRK Store Settings) + sample-pricing switch.
 * All public store details shown across the theme come from this single option.
 */
if ( ! defined( 'ABSPATH' ) ) { exit; }

function lrk_default_settings() {
	$data = lrk_data( 'site' );
	$s    = $data['site'];
	return array(
		'business_name'            => $s['name'],
		'short_name'               => $s['shortName'],
		'tagline'                  => $s['tagline'],
		'description'              => $s['description'],
		'positioning'              => $s['positioning'],
		'business_type'            => $s['businessType'],
		'phone_primary_label'      => $s['phones'][0]['label'],
		'phone_primary_tel'        => $s['phones'][0]['tel'],
		'phone_primary_whatsapp'   => $s['phones'][0]['whatsapp'],
		'phone_secondary_label'    => $s['phones'][1]['label'],
		'phone_secondary_tel'      => $s['phones'][1]['tel'],
		'phone_secondary_whatsapp' => $s['phones'][1]['whatsapp'],
		'email'                    => $s['email'],
		'address_line1'            => $s['address']['line1'],
		'address_line2'            => $s['address']['line2'],
		'address_locality'         => $s['address']['locality'],
		'address_city'             => $s['address']['city'],
		'address_region'           => $s['address']['region'],
		'address_postal'           => $s['address']['postalCode'],
		'address_country'          => $s['address']['country'],
		'hours_display'            => $s['hours']['display'],
		'hours_note'               => $s['hours']['note'],
		'instagram_handle'         => $s['instagram']['handle'],
		'instagram_url'            => $s['instagram']['url'],
		'online_city'              => $s['onlineOrdering']['city'],
		'online_note'              => $s['onlineOrdering']['note'],
		'online_short_note'        => $s['onlineOrdering']['shortNote'],
		'directions_url'           => $s['directionsUrl'],
		'google_maps_label'        => $s['mapsSearchLabel'],
		'announcement_items'       => "Wholesaler · Distributor · Retailer\nSingle-piece & bulk orders\nOnline orders within Hyderabad city only\nStore hours {hours}",
		'sample_pricing'           => 1,
	);
}

/** Complete settings array (defaults merged with saved option). */
function lrk_settings() {
	static $settings = null;
	if ( null === $settings ) {
		$saved    = get_option( 'lrk_settings', array() );
		$settings = wp_parse_args( is_array( $saved ) ? $saved : array(), lrk_default_settings() );
	}
	return $settings;
}

function lrk_setting( $key, $default = '' ) {
	$s = lrk_settings();
	return isset( $s[ $key ] ) && '' !== $s[ $key ] ? $s[ $key ] : $default;
}

/** True while placeholder sample prices are in use (preview bar + markers + no offers in JSON-LD). */
function lrk_sample_pricing() {
	return ! empty( lrk_settings()['sample_pricing'] );
}

/** First (WhatsApp) phone record. */
function lrk_primary_phone() {
	return array(
		'label'    => lrk_setting( 'phone_primary_label', '+91 90325 19502' ),
		'tel'      => lrk_setting( 'phone_primary_tel', '+919032519502' ),
		'whatsapp' => lrk_setting( 'phone_primary_whatsapp', '919032519502' ),
	);
}

/** Secondary phone record. */
function lrk_secondary_phone() {
	return array(
		'label'    => lrk_setting( 'phone_secondary_label', '+91 93963 59701' ),
		'tel'      => lrk_setting( 'phone_secondary_tel', '+919396359701' ),
		'whatsapp' => lrk_setting( 'phone_secondary_whatsapp', '919396359701' ),
	);
}

/** Address lines joined for compact display. */
function lrk_address_line( $include_country = false ) {
	$parts = array(
		lrk_setting( 'address_line1' ),
		lrk_setting( 'address_line2' ),
		lrk_setting( 'address_locality' ),
		lrk_setting( 'address_city' ) . ', ' . lrk_setting( 'address_region' ) . ' ' . lrk_setting( 'address_postal' ),
	);
	if ( $include_country ) {
		$parts[] = lrk_setting( 'address_country' );
	}
	return implode( ', ', array_filter( $parts ) );
}

/** Marquee items, with {hours} replaced and preview badge appended in sample mode. */
function lrk_announcement_items() {
	$raw   = (string) lrk_setting( 'announcement_items' );
	$lines = array_values( array_filter( array_map( 'trim', preg_split( '/\r\n|\r|\n/', $raw ) ) ) );
	$lines = array_map( function ( $line ) {
		return str_replace( '{hours}', lrk_setting( 'hours_display' ), $line );
	}, $lines );
	if ( lrk_sample_pricing() ) {
		$lines[] = 'Preview: sample prices shown';
	}
	return $lines;
}

/** Register the option. */
function lrk_register_settings() {
	register_setting( 'lrk_settings_group', 'lrk_settings', array(
		'type'              => 'array',
		'sanitize_callback' => 'lrk_sanitize_settings',
		'default'           => lrk_default_settings(),
	) );
}
add_action( 'admin_init', 'lrk_register_settings' );

function lrk_sanitize_settings( $input ) {
	$defaults = lrk_default_settings();
	$out      = array();
	foreach ( $defaults as $key => $default ) {
		if ( 'sample_pricing' === $key ) {
			$out[ $key ] = empty( $input[ $key ] ) ? 0 : 1;
			continue;
		}
		if ( ! isset( $input[ $key ] ) ) {
			$out[ $key ] = $default;
			continue;
		}
		$value = $input[ $key ];
		if ( in_array( $key, array( 'announcement_items' ), true ) ) {
			$out[ $key ] = sanitize_textarea_field( $value );
		} elseif ( in_array( $key, array( 'email' ), true ) ) {
			$out[ $key ] = sanitize_email( $value );
		} elseif ( in_array( $key, array( 'description', 'positioning', 'online_note' ), true ) ) {
			$out[ $key ] = sanitize_textarea_field( $value );
		} else {
			$out[ $key ] = sanitize_text_field( $value );
		}
		if ( '' === trim( (string) $out[ $key ] ) && ! in_array( $key, array( 'phone_secondary_label', 'phone_secondary_tel', 'phone_secondary_whatsapp', 'address_line2', 'hours_note' ), true ) ) {
			$out[ $key ] = $default;
		}
	}
	// Digits only for WhatsApp numbers.
	foreach ( array( 'phone_primary_whatsapp', 'phone_secondary_whatsapp' ) as $k ) {
		$out[ $k ] = preg_replace( '/\D+/', '', (string) $out[ $k ] );
	}
	return $out;
}

/** Admin menu: LRK Store Settings + Starter Importer. */
function lrk_admin_menu() {
	add_menu_page(
		'LRK Store Settings',
		'LRK Store',
		'manage_options',
		'lrk-settings',
		'lrk_render_settings_page',
		'dashicons-store',
		58
	);
	add_submenu_page( 'lrk-settings', 'LRK Store Settings', 'Store Settings', 'manage_options', 'lrk-settings', 'lrk_render_settings_page' );
	add_submenu_page( 'lrk-settings', 'LRK Starter Importer', 'Starter Importer', 'manage_options', 'lrk-importer', 'lrk_render_importer_page' );
}
add_action( 'admin_menu', 'lrk_admin_menu' );

function lrk_admin_field( $key, $label, $type = 'text', $hint = '' ) {
	$s     = lrk_settings();
	$value = isset( $s[ $key ] ) ? $s[ $key ] : '';
	$name  = 'lrk_settings[' . $key . ']';
	echo '<tr><th scope="row"><label for="lrk-' . esc_attr( $key ) . '">' . esc_html( $label ) . '</label></th><td>';
	if ( 'textarea' === $type ) {
		echo '<textarea id="lrk-' . esc_attr( $key ) . '" name="' . esc_attr( $name ) . '" rows="3" class="large-text">' . esc_textarea( $value ) . '</textarea>';
	} else {
		echo '<input id="lrk-' . esc_attr( $key ) . '" name="' . esc_attr( $name ) . '" type="' . esc_attr( $type ) . '" value="' . esc_attr( $value ) . '" class="regular-text" />';
	}
	if ( $hint ) {
		echo '<p class="description">' . wp_kses_post( $hint ) . '</p>';
	}
	echo '</td></tr>';
}

function lrk_render_settings_page() {
	if ( ! current_user_can( 'manage_options' ) ) { return; }
	$sample = lrk_sample_pricing();
	?>
	<div class="wrap">
		<h1>LRK Store Settings</h1>
		<?php settings_errors(); ?>
		<div class="notice notice-info"><p>
			These details feed the header, footer, contact sections, WhatsApp links, forms and structured data.
			Products, categories and prices are managed in <a href="<?php echo esc_url( admin_url( 'edit.php?post_type=product' ) ); ?>">Products</a>.
			<?php if ( $sample ) : ?>
				<strong>Sample pricing mode is currently ON</strong> — the preview bar, “Sample price” markers and sample notices are visible, and prices are kept out of metadata and Product structured data.
			<?php else : ?>
				<strong>Sample pricing mode is OFF</strong> — live prices are shown and included in metadata and structured data.
			<?php endif; ?>
		</p></div>
		<form method="post" action="options.php">
			<?php settings_fields( 'lrk_settings_group' ); ?>
			<h2 class="title">Pricing preview</h2>
			<table class="form-table" role="presentation">
				<tr>
					<th scope="row">Sample pricing mode</th>
					<td>
						<label><input type="checkbox" name="lrk_settings[sample_pricing]" value="1" <?php checked( $sample ); ?> /> Show preview pricing bar and “Sample price” markers; hide prices from search metadata and JSON-LD</label>
						<p class="description">Turn this <strong>OFF only after</strong> every product price has been replaced with the owner-approved real MRP and LRK giving price in WooCommerce → Products.</p>
					</td>
				</tr>
			</table>

			<h2 class="title">Store details</h2>
			<table class="form-table" role="presentation">
				<?php
				lrk_admin_field( 'business_name', 'Business name' );
				lrk_admin_field( 'short_name', 'Short name' );
				lrk_admin_field( 'tagline', 'Tagline' );
				lrk_admin_field( 'description', 'Meta description', 'textarea' );
				lrk_admin_field( 'positioning', 'Business positioning (footer)', 'textarea' );
				lrk_admin_field( 'business_type', 'Business type' );
				lrk_admin_field( 'phone_primary_label', 'Primary phone (display)' );
				lrk_admin_field( 'phone_primary_tel', 'Primary phone (tel: link)', 'text', 'Example: <code>+919032519502</code>' );
				lrk_admin_field( 'phone_primary_whatsapp', 'Primary WhatsApp number', 'text', 'Digits only, country code first — example: <code>919032519502</code>' );
				lrk_admin_field( 'phone_secondary_label', 'Secondary phone (display)' );
				lrk_admin_field( 'phone_secondary_tel', 'Secondary phone (tel: link)' );
				lrk_admin_field( 'phone_secondary_whatsapp', 'Secondary WhatsApp number' );
				lrk_admin_field( 'email', 'Email', 'email' );
				lrk_admin_field( 'address_line1', 'Address line 1' );
				lrk_admin_field( 'address_line2', 'Address line 2' );
				lrk_admin_field( 'address_locality', 'Locality' );
				lrk_admin_field( 'address_city', 'City' );
				lrk_admin_field( 'address_region', 'State' );
				lrk_admin_field( 'address_postal', 'PIN code' );
				lrk_admin_field( 'address_country', 'Country' );
				lrk_admin_field( 'hours_display', 'Store hours' );
				lrk_admin_field( 'hours_note', 'Hours note' );
				lrk_admin_field( 'instagram_handle', 'Instagram handle' );
				lrk_admin_field( 'instagram_url', 'Instagram URL', 'url' );
				lrk_admin_field( 'online_city', 'Online order city' );
				lrk_admin_field( 'online_note', 'Online ordering note', 'textarea' );
				lrk_admin_field( 'online_short_note', 'Online ordering short note' );
				lrk_admin_field( 'directions_url', 'Google Maps directions URL', 'url' );
				lrk_admin_field( 'google_maps_label', 'Google Maps search label' );
				lrk_admin_field( 'announcement_items', 'Announcement marquee items', 'textarea', 'One item per line. Use <code>{hours}</code> to insert the store hours above.' );
				?>
			</table>
			<?php submit_button( 'Save LRK settings' ); ?>
		</form>
	</div>
	<?php
}
