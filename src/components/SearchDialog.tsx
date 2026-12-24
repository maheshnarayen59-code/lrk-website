"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowRight, ArrowUpRight, Search, X } from "lucide-react";
import { useCatalogue } from "@/components/CatalogueProvider";
import { quickSearch } from "@/lib/catalogue";
import { getPriceBreakdown } from "@/lib/pricing";
import { cn } from "@/lib/utils";

const SUGGESTIONS = [
  "Acupressure mat",
  "Sujok ring",
  "TENS",
  "Magnetic belt",
  "Cupping set",
  "Massager",
];

const FOCUSABLE =
  'a[href], button:not([disabled]), input:not([disabled]), textarea, select, [tabindex]:not([tabindex="-1"])';

type SearchDialogProps = {
  open: boolean;
  onClose: () => void;
};

export function SearchDialog({ open, onClose }: SearchDialogProps) {
  const router = useRouter();
  const [query, setQuery] = useState("");
  const [activeIndex, setActiveIndex] = useState(-1);
  const inputRef = useRef<HTMLInputElement>(null);
  const panelRef = useRef<HTMLDivElement>(null);

  const trimmed = query.trim();
  const { products, prices, samplePricing } = useCatalogue();
  const productCount = products.length;
  const results = useMemo(
    () => quickSearch(trimmed, { limit: 6, products }),
    [trimmed, products],
  );
  const flatTargets = useMemo(
    () => [
      ...results.products.map((p) => ({ href: `/products/${p.slug}/` })),
      ...results.categories.map((c) => ({ href: `/categories/${c.slug}/` })),
    ],
    [results],
  );
  const hasResults = flatTargets.length > 0;

  const close = useCallback(() => {
    onClose();
  }, [onClose]);

  // Focus input, lock scroll and handle Escape / Tab while open.
  useEffect(() => {
    if (!open) return;
    const previousActive = document.activeElement as HTMLElement | null;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const focusTimer = window.setTimeout(() => inputRef.current?.focus(), 30);

    function onKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") {
        event.preventDefault();
        close();
        return;
      }
      if (event.key === "Tab" && panelRef.current) {
        const nodes = Array.from(panelRef.current.querySelectorAll<HTMLElement>(FOCUSABLE)).filter(
          (el) => el.offsetParent !== null,
        );
        if (nodes.length === 0) return;
        const first = nodes[0];
        const last = nodes[nodes.length - 1];
        if (event.shiftKey && document.activeElement === first) {
          event.preventDefault();
          last.focus();
        } else if (!event.shiftKey && document.activeElement === last) {
          event.preventDefault();
          first.focus();
        }
      }
    }

    document.addEventListener("keydown", onKeyDown);
    return () => {
      window.clearTimeout(focusTimer);
      document.removeEventListener("keydown", onKeyDown);
      document.body.style.overflow = previousOverflow;
      previousActive?.focus?.();
    };
  }, [open, close]);

  if (!open) return null;

  function goToTarget(href: string) {
    close();
    router.push(href);
  }

  function submitAll() {
    const target = trimmed ? `/catalogue/?q=${encodeURIComponent(trimmed)}` : "/catalogue/";
    goToTarget(target);
  }

  function handleInputKeyDown(event: React.KeyboardEvent<HTMLInputElement>) {
    if (event.key === "ArrowDown") {
      event.preventDefault();
      if (!hasResults) return;
      setActiveIndex((current) => (current + 1) % flatTargets.length);
    } else if (event.key === "ArrowUp") {
      event.preventDefault();
      if (!hasResults) return;
      setActiveIndex((current) => (current <= 0 ? flatTargets.length - 1 : current - 1));
    } else if (event.key === "Enter") {
      event.preventDefault();
      if (activeIndex >= 0 && flatTargets[activeIndex]) {
        goToTarget(flatTargets[activeIndex].href);
      } else {
        submitAll();
      }
    }
  }

  return (
    <div className="fixed inset-0 z-[95] flex items-start justify-center px-3 pt-[8vh] sm:px-6 sm:pt-[11vh]">
      <button
        type="button"
        aria-label="Close search"
        tabIndex={-1}
        onClick={close}
        className="absolute inset-0 cursor-default bg-forest-950/75 backdrop-blur-[6px] animate-fade-in"
      />
      <div
        ref={panelRef}
        role="dialog"
        aria-modal="true"
        aria-label="Search the LRK product catalogue"
        className="relative flex max-h-[82vh] w-full max-w-2xl flex-col overflow-hidden rounded-[1.75rem] border border-gold-400/25 bg-ivory-50 shadow-[0_40px_100px_-30px_rgba(0,0,0,0.65)] animate-rise"
      >
        {/* Search bar */}
        <div className="flex items-center gap-3 border-b border-line px-4 py-3.5 sm:px-6">
          <Search className="h-5 w-5 shrink-0 text-emerald-700" aria-hidden="true" />
          <input
            ref={inputRef}
            type="search"
            aria-label="Search products by name, catalogue code or category"
            aria-controls="search-results"
            autoComplete="off"
            spellCheck={false}
            value={query}
            onChange={(e) => {
              setQuery(e.target.value);
              setActiveIndex(-1);
            }}
            onKeyDown={handleInputKeyDown}
            placeholder="Search products, codes or categories…"
            className="h-11 min-w-0 flex-1 bg-transparent text-[1rem] font-medium text-forest-900 outline-none placeholder:text-ink-400 [&::-webkit-search-cancel-button]:hidden"
          />
          {query && (
            <button
              type="button"
              onClick={() => {
                setQuery("");
                setActiveIndex(-1);
                inputRef.current?.focus();
              }}
              className="rounded-full px-2.5 py-1 font-display text-[0.68rem] font-bold uppercase tracking-[0.14em] text-ink-500 transition-colors hover:bg-ivory-200 hover:text-forest-900"
            >
              Clear
            </button>
          )}
          <button
            type="button"
            onClick={close}
            aria-label="Close search"
            className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-line bg-ivory-100 text-ink-700 transition-colors hover:border-gold-400 hover:text-forest-900"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>

        {/* Results */}
        <div id="search-results" className="min-h-0 flex-1 overflow-y-auto px-3 py-3 sm:px-4">
          {!trimmed && (
            <div className="px-2 py-2 sm:px-3">
              <p className="font-display text-[0.68rem] font-extrabold uppercase tracking-[0.2em] text-gold-700">
                Popular searches
              </p>
              <div className="mt-3 flex flex-wrap gap-2">
                {SUGGESTIONS.map((s) => (
                  <button
                    key={s}
                    type="button"
                    onClick={() => {
                      setQuery(s);
                      setActiveIndex(-1);
                      inputRef.current?.focus();
                    }}
                    className="inline-flex min-h-9 items-center rounded-full border border-line bg-card px-3.5 py-1.5 text-[0.82rem] font-medium text-ink-700 transition-colors hover:border-emerald-700 hover:bg-sage-50 hover:text-forest-900"
                  >
                    {s}
                  </button>
                ))}
              </div>
              <p className="mt-5 text-[0.82rem] leading-relaxed text-ink-500">
                Search across {productCount} catalogue listings by product name, catalogue code, type
                or category.{" "}
                {samplePricing
                  ? "Sample prices are shown for preview; our team confirms final prices and availability."
                  : "Prices shown are LRK’s current giving prices; availability is confirmed on enquiry."}
              </p>
            </div>
          )}

          {trimmed && !hasResults && (
            <div className="px-3 py-8 text-center sm:px-6">
              <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-sage-100 text-emerald-800">
                <Search className="h-6 w-6" aria-hidden="true" />
              </div>
              <p className="mt-4 font-display text-lg font-bold text-forest-900">
                No catalogue matches for “{trimmed}”
              </p>
              <p className="mx-auto mt-2 max-w-sm text-sm leading-relaxed text-ink-600">
                Try a shorter word, a catalogue code (like 484 or CL6) or browse all categories. Our
                team can also check the item for you on WhatsApp.
              </p>
              <Link
                href="/catalogue/"
                onClick={close}
                className="btn btn-outline-dark btn-sm mt-5"
              >
                Browse full catalogue
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
            </div>
          )}

          {trimmed && hasResults && (
            <div>
              <p className="sr-only" role="status" aria-live="polite">
                {results.products.length} {results.products.length === 1 ? "product" : "products"} and{" "}
                {results.categories.length} {results.categories.length === 1 ? "category" : "categories"}{" "}
                found.
              </p>

              {results.products.length > 0 && (
                <div>
                  <p className="px-2 pb-1.5 pt-1 font-display text-[0.66rem] font-extrabold uppercase tracking-[0.2em] text-gold-700 sm:px-3">
                    Products
                  </p>
                  <ul aria-label="Matching products" className="space-y-1">
                    {results.products.map((product, index) => {
                      const targetIndex = index;
                      const isActive = activeIndex === targetIndex;
                      const rawPrice = prices[product.slug];
                      const price = rawPrice ? getPriceBreakdown(rawPrice) : null;
                      return (
                        <li key={product.slug}>
                          <Link
                            href={`/products/${product.slug}/`}
                            onClick={close}
                            onMouseEnter={() => setActiveIndex(targetIndex)}
                            className={cn(
                              "flex items-center gap-3.5 rounded-2xl px-2.5 py-2.5 transition-colors sm:px-3",
                              isActive ? "bg-sage-100" : "hover:bg-ivory-200/70",
                            )}
                          >
                            <span className="relative h-14 w-[4.7rem] shrink-0 overflow-hidden rounded-xl border border-line bg-card">
                              <Image
                                src={product.image}
                                alt=""
                                fill
                                unoptimized
                                sizes="76px"
                                className="object-contain p-0.5"
                              />
                            </span>
                            <span className="min-w-0 flex-1">
                              <span className="block truncate font-display text-[0.92rem] font-bold text-forest-900">
                                {product.name}
                              </span>
                              <span className="mt-0.5 block text-[0.76rem] font-medium text-ink-500">
                                {product.code ? `Code ${product.code} · ` : ""}
                                {price ? (
                                  <>
                                    <span className="font-semibold text-forest-900">
                                      {price.priceLabel}
                                    </span>
                                    {price.hasDiscount && (
                                      <span>
                                        {" "}
                                        · MRP{" "}
                                        <span className="line-through decoration-ink-400/80">
                                          {price.mrpLabel}
                                        </span>{" "}
                                        · {price.discountPercent}% off
                                      </span>
                                    )}
                                    {samplePricing && (
                                      <span className="text-gold-700"> · sample</span>
                                    )}
                                  </>
                                ) : (
                                  "Price on Request"
                                )}
                              </span>
                            </span>
                            <ArrowUpRight
                              className="h-4 w-4 shrink-0 text-ink-400"
                              aria-hidden="true"
                            />
                          </Link>
                        </li>
                      );
                    })}
                  </ul>
                </div>
              )}

              {results.categories.length > 0 && (
                <div className="mt-2">
                  <p className="px-2 pb-1.5 pt-2 font-display text-[0.66rem] font-extrabold uppercase tracking-[0.2em] text-gold-700 sm:px-3">
                    Categories
                  </p>
                  <div className="flex flex-wrap gap-2 px-2 pb-1 sm:px-3">
                    {results.categories.map((category, index) => {
                      const targetIndex = results.products.length + index;
                      const isActive = activeIndex === targetIndex;
                      return (
                        <Link
                          key={category.slug}
                          href={`/categories/${category.slug}/`}
                          onClick={close}
                          onMouseEnter={() => setActiveIndex(targetIndex)}
                          className={cn(
                            "inline-flex min-h-9 items-center gap-1.5 rounded-full border px-3.5 py-1.5 text-[0.8rem] font-semibold transition-colors",
                            isActive
                              ? "border-emerald-800 bg-emerald-800 text-ivory-50"
                              : "border-line bg-card text-forest-900 hover:border-emerald-700",
                          )}
                        >
                          {category.name}
                          <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                        </Link>
                      );
                    })}
                  </div>
                </div>
              )}
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="flex items-center justify-between gap-3 border-t border-line bg-ivory-100/70 px-4 py-3 sm:px-6">
          <p className="hidden items-center gap-2 text-[0.72rem] text-ink-500 sm:flex">
            <kbd className="rounded-md border border-line bg-ivory-50 px-1.5 py-0.5 font-sans text-[0.65rem] font-semibold text-ink-600">
              ↑↓
            </kbd>
            to move
            <kbd className="ml-1 rounded-md border border-line bg-ivory-50 px-1.5 py-0.5 font-sans text-[0.65rem] font-semibold text-ink-600">
              Enter
            </kbd>
            to open
          </p>
          <button
            type="button"
            onClick={submitAll}
            className="btn btn-primary btn-sm ml-auto"
          >
            {trimmed ? `See all results for “${trimmed.length > 18 ? `${trimmed.slice(0, 18)}…` : trimmed}”` : "Browse catalogue"}
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>
      </div>
    </div>
  );
}
