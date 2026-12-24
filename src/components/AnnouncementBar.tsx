"use client";

import { useCatalogue } from "@/components/CatalogueProvider";
import { site } from "@/data/site";

export function AnnouncementBar() {
  const { samplePricing } = useCatalogue();
  const items = [
    "Wholesaler · Distributor · Retailer",
    "Single-piece & bulk orders",
    site.onlineOrdering.shortNote,
    `Store hours ${site.hours.display}`,
    samplePricing ? "Preview: sample prices shown" : "MRP & giving price shown",
  ];

  return (
    <div className="relative overflow-hidden border-b border-gold-400/15 bg-forest-950 text-gold-200">
      <p className="sr-only">
        {items.join(". ")}. {site.hours.note}
      </p>
      <div className="marquee flex h-9 items-center overflow-hidden" aria-hidden="true">
        <div className="marquee-track">
          {[0, 1, 2, 3].map((group) => (
            <div key={group} className="flex shrink-0 items-center">
              {items.map((item, index) => (
                <span
                  key={`${group}-${item}`}
                  className="flex shrink-0 items-center gap-8 whitespace-nowrap px-8 font-display text-[0.62rem] font-bold uppercase tracking-[0.2em] text-gold-200/90"
                >
                  <span>{item}</span>
                  {index === items.length - 1 && (
                    <span className="text-[0.5rem] text-gold-400/60">◆</span>
                  )}
                </span>
              ))}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
