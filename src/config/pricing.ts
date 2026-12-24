import pricingFile from "../../content/pricing.json";

/**
 * Pricing presentation flag — stored in `content/pricing.json` as
 * `samplePricing` so it can be switched from the browser price editor at
 * `/priceupdate/` (or by editing the JSON directly in the repository).
 *
 * `true` (current state): the figures in `content/pricing.json` are PLACEHOLDER
 * sample prices used to preview the MRP / giving-price / discount layout. While
 * this flag is true the site shows a "Preview pricing" bar, a "Sample price"
 * marker on cards and product pages, and keeps prices out of metadata and
 * Product structured data.
 *
 * Before launch: replace the figures in `content/pricing.json` with the owner's
 * approved real MRP and giving prices, then set `samplePricing` to `false`.
 * The banner and sample markers disappear, and prices are included in metadata
 * and JSON-LD offers automatically on the next build.
 */
export const SAMPLE_PRICING: boolean = pricingFile.samplePricing === true;
