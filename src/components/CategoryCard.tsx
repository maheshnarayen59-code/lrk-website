"use client";

import Image from "next/image";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { useCatalogue } from "@/components/CatalogueProvider";
import type { Category } from "@/data/categories";
import { formatINR, getPriceBreakdown } from "@/lib/pricing";
import { cn } from "@/lib/utils";

type CategoryCardProps = {
  category: Category;
  index?: number;
  productCount: number;
  className?: string;
};

export function CategoryCard({ category: listed, index, productCount, className }: CategoryCardProps) {
  const { products, prices, categories } = useCatalogue();
  const category = categories.find((c) => c.slug === listed.slug) ?? listed;
  const hasProducts = productCount > 0;
  const inCategory = products.filter((p) => p.category === category.slug);
  const lowestPrice = inCategory.reduce<number | null>((lowest, product) => {
    const entry = prices[product.slug];
    const breakdown = entry ? getPriceBreakdown(entry) : null;
    if (!breakdown) return lowest;
    return lowest === null || breakdown.price < lowest ? breakdown.price : lowest;
  }, null);

  return (
    <Link
      href={`/categories/${category.slug}/`}
      className={cn(
        "group relative flex h-full flex-col overflow-hidden rounded-[1.6rem] border border-line bg-card shadow-card transition-all duration-500 hover:-translate-y-1.5 hover:border-gold-400/80 hover:shadow-lift",
        className,
      )}
    >
      <div className="media-frame relative aspect-[4/3] overflow-hidden">
        <Image
          src={category.image}
          alt={
            category.imageAlt ??
            (category.coverProduct
              ? `${category.name} — ${category.summary}`
              : `${category.name}: product image to be added`)
          }
          fill
          unoptimized
          sizes="(min-width:1280px) 30vw, (min-width:640px) 45vw, 100vw"
          className="object-contain p-2.5 transition-transform duration-700 ease-out group-hover:scale-[1.05]"
        />
        {typeof index === "number" && (
          <span className="absolute left-4 top-4 inline-flex h-8 min-w-8 items-center justify-center rounded-full border border-line/80 bg-ivory-50/90 px-2 font-display text-[0.68rem] font-extrabold tracking-[0.14em] text-gold-700 backdrop-blur">
            {String(index + 1).padStart(2, "0")}
          </span>
        )}
        <span
          className={cn(
            "absolute right-4 top-4 rounded-full px-3 py-1.5 font-display text-[0.62rem] font-extrabold uppercase tracking-[0.16em] backdrop-blur",
            hasProducts
              ? "bg-forest-900/85 text-gold-300"
              : "bg-gold-400 text-forest-950",
          )}
        >
          {hasProducts ? `${productCount} ${productCount === 1 ? "product" : "products"}` : "Range on enquiry"}
        </span>
      </div>

      <div className="flex flex-1 flex-col p-5 pt-4 sm:p-6 sm:pt-5">
        <h3 className="font-display text-[1.1rem] font-bold leading-snug tracking-[-0.02em] text-forest-900 transition-colors duration-300 group-hover:text-emerald-700 sm:text-[1.18rem]">
          {category.name}
        </h3>
        <p className="mt-2 text-[0.875rem] leading-relaxed text-ink-600">{category.summary}</p>
        <div className="mt-auto flex items-end justify-between gap-3 pt-5">
          <div className="min-w-0">
            {lowestPrice !== null && (
              <p className="font-display text-[0.94rem] font-extrabold tracking-[-0.015em] text-forest-900">
                From {formatINR(lowestPrice)}
              </p>
            )}
            <span
              className={cn(
                "font-display text-[0.72rem] font-bold uppercase tracking-[0.18em] text-gold-700",
                lowestPrice !== null && "mt-1 block",
              )}
            >
              {hasProducts ? "Browse range" : "Enquire about range"}
            </span>
          </div>
          <span
            aria-hidden="true"
            className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-line bg-ivory-50 text-forest-900 transition-all duration-300 group-hover:border-emerald-800 group-hover:bg-emerald-800 group-hover:text-gold-300"
          >
            <ArrowUpRight className="h-4 w-4" />
          </span>
        </div>
      </div>
    </Link>
  );
}
