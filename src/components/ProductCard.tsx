"use client";

import Image from "next/image";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { useCatalogue } from "@/components/CatalogueProvider";
import { categoryBySlug } from "@/data/categories";
import type { Product } from "@/data/products";
import { getPriceBreakdown } from "@/lib/pricing";
import { cn } from "@/lib/utils";

type ProductCardProps = {
  product: Product;
  className?: string;
  priority?: boolean;
  sizes?: string;
};

export function ProductCard({ product, className, priority = false, sizes }: ProductCardProps) {
  const category = categoryBySlug[product.category];
  const { prices, samplePricing } = useCatalogue();
  const rawPrice = prices[product.slug];
  const price = rawPrice ? getPriceBreakdown(rawPrice) : null;

  return (
    <article
      className={cn(
        "group relative h-full overflow-hidden rounded-[1.5rem] border border-line bg-card shadow-card transition-all duration-500 hover:-translate-y-1.5 hover:border-gold-400/80 hover:shadow-lift",
        className,
      )}
    >
      <Link href={`/products/${product.slug}/`} className="flex h-full flex-col">
        <div className="media-frame relative aspect-[4/3] overflow-hidden">
          <Image
            src={product.image}
            alt={product.imageAlt}
            fill
            unoptimized
            priority={priority}
            sizes={sizes ?? "(min-width:1280px) 22vw, (min-width:768px) 30vw, (min-width:480px) 45vw, 100vw"}
            className="object-contain p-2 transition-transform duration-700 ease-out group-hover:scale-[1.06]"
          />
          <span className="absolute left-3.5 top-3.5 rounded-full border border-line/80 bg-ivory-50/92 px-2.5 py-1 font-display text-[0.62rem] font-extrabold uppercase tracking-[0.14em] text-forest-800 backdrop-blur">
            {product.code ? `Code ${product.code}` : "Catalogue item"}
          </span>
          {price?.hasDiscount && (
            <span className="absolute right-3.5 top-3.5 rounded-full bg-forest-900/90 px-2.5 py-1 font-display text-[0.62rem] font-extrabold uppercase tracking-[0.12em] text-gold-300 backdrop-blur">
              {price.discountPercent}% off
            </span>
          )}
          <span
            aria-hidden="true"
            className="absolute bottom-3.5 right-3.5 flex h-8 w-8 items-center justify-center rounded-full border border-line/80 bg-ivory-50/92 text-forest-900 opacity-0 backdrop-blur transition-all duration-300 group-hover:opacity-100 group-focus-within:opacity-100"
          >
            <ArrowUpRight className="h-3.5 w-3.5" />
          </span>
        </div>

        <div className="flex flex-1 flex-col p-4 pt-3.5 sm:p-5 sm:pt-4">
          {category && (
            <p className="font-display text-[0.62rem] font-extrabold uppercase tracking-[0.2em] text-gold-700">
              {category.shortName}
            </p>
          )}
          <h3 className="mt-1.5 font-display text-[0.98rem] font-bold leading-snug tracking-[-0.015em] text-forest-900 transition-colors duration-300 group-hover:text-emerald-700 sm:text-[1.02rem]">
            {product.name}
          </h3>

          <div className="mt-auto border-t border-line/80 pt-4 [margin-top:auto]">
            {price ? (
              <>
                <div className="flex flex-wrap items-baseline gap-x-2 gap-y-1">
                  <span className="font-display text-[1.08rem] font-extrabold leading-none tracking-[-0.02em] text-forest-900">
                    {price.priceLabel}
                  </span>
                  {price.hasDiscount && (
                    <span className="text-[0.74rem] font-medium text-ink-500">
                      MRP{" "}
                      <span className="line-through decoration-ink-400/80">{price.mrpLabel}</span>
                    </span>
                  )}
                </div>
                <div className="mt-2 flex flex-wrap items-center justify-between gap-x-2 gap-y-1.5">
                  {price.hasDiscount ? (
                    <span className="inline-flex items-center rounded-full bg-gold-100 px-2.5 py-1 font-display text-[0.62rem] font-extrabold uppercase tracking-[0.08em] text-gold-700">
                      {price.discountPercent}% off · Save {price.discountAmountLabel}
                    </span>
                  ) : (
                    <span className="text-[0.68rem] font-medium text-ink-500">
                      MRP {price.mrpLabel}
                    </span>
                  )}
                  <span className="rounded-full bg-sage-50 px-2.5 py-1 text-[0.68rem] font-semibold text-emerald-700 transition-colors duration-300 group-hover:bg-emerald-800 group-hover:text-gold-200">
                    Enquire
                  </span>
                </div>
                {samplePricing && (
                  <p className="mt-1.5 text-[0.62rem] font-semibold uppercase tracking-[0.12em] text-ink-400">
                    Sample price
                  </p>
                )}
              </>
            ) : (
              <div className="flex items-end justify-between gap-2">
                <div className="min-w-0">
                  <p className="font-display text-[0.62rem] font-bold uppercase tracking-[0.16em] text-ink-400">
                    Price
                  </p>
                  <p className="mt-0.5 font-display text-[0.86rem] font-extrabold tracking-[-0.01em] text-forest-900">
                    Price on Request
                  </p>
                </div>
                <span className="shrink-0 rounded-full bg-sage-50 px-2.5 py-1 text-[0.68rem] font-semibold text-emerald-700 transition-colors duration-300 group-hover:bg-emerald-800 group-hover:text-gold-200">
                  Enquire
                </span>
              </div>
            )}
          </div>
        </div>
      </Link>
    </article>
  );
}
