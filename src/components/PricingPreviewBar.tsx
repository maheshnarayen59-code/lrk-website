"use client";

import { useCatalogue } from "@/components/CatalogueProvider";

/**
 * Slim site-wide notice shown only while preview mode is on, so sample
 * MRP / discount figures are never mistaken for final advertised prices.
 * It disappears automatically once the flag is set to false.
 */
export function PricingPreviewBar() {
  const { samplePricing } = useCatalogue();
  if (!samplePricing) return null;

  return (
    <div role="note" aria-label="Preview pricing notice" className="border-b border-gold-500/40 bg-gold-100">
      <div className="container-lrk flex items-center justify-center gap-2.5 py-2 text-center">
        <span
          aria-hidden="true"
          className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-forest-900 font-display text-[0.68rem] font-extrabold text-gold-300"
        >
          ₹
        </span>
        <p className="text-[0.74rem] font-medium leading-snug text-forest-950 sm:text-[0.8rem]">
          <strong className="font-display font-extrabold">Preview pricing:</strong> sample MRP and
          giving prices are shown for layout only — final prices will be confirmed before launch.
        </p>
      </div>
    </div>
  );
}
