/**
 * LRK price list — loaded from `content/pricing.json` (single source of truth).
 *
 * ⚠ IMPORTANT — THE FIGURES CURRENTLY IN content/pricing.json ARE SAMPLES ⚠
 * They are PLACEHOLDERS created only to build and preview the MRP /
 * giving-price / discount layout and are NOT real LRK prices. The
 * `samplePricing` flag in the same file (read as `SAMPLE_PRICING` in
 * src/config/pricing.ts) is currently `true`, which keeps the preview notice
 * and "Sample price" markers visible and keeps prices out of search metadata
 * and structured data.
 *
 * HOW TO UPDATE PRICES
 * 1. In the browser (after deployment): open `/priceupdate/` and publish changes —
 *    see README "Owner price editor". That commits `content/pricing.json` to
 *    the repository; the host rebuilds the site automatically.
 * 2. Or edit `content/pricing.json` directly in the repository:
 *    `"<product-slug>": { "mrp": 3499, "price": 2499 }` where `mrp` is the
 *    Actual MRP and `price` is LRK's giving price in rupees. Keep `price`
 *    below `mrp` to show a discount; set it equal to `mrp` for no discount.
 * 3. When every product has a verified, owner-approved price, set
 *    `"samplePricing": false` in the same file and rebuild.
 * 4. Run `npm test` — it checks that every product has a valid price entry
 *    (while `samplePricing` is true it also requires `price < mrp` so the
 *    discount layout is previewed on every product).
 */

import pricingFile from "../../content/pricing.json";
import type { ProductPrice } from "@/lib/pricing";

type PricingFile = {
  samplePricing: boolean;
  prices: Record<string, ProductPrice>;
};

const pricingData = pricingFile as PricingFile;

export const priceList: Record<string, ProductPrice> = pricingData.prices;

export function getProductPrice(slug: string): ProductPrice | undefined {
  return priceList[slug];
}
