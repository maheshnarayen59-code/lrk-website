"use client";

import { useMemo, useSyncExternalStore } from "react";
import { LayoutGrid, PackageSearch, RotateCcw, Search, SlidersHorizontal, X } from "lucide-react";
import { useCatalogue } from "@/components/CatalogueProvider";
import { ProductCard } from "@/components/ProductCard";
import { WhatsAppButton } from "@/components/WhatsAppButton";
import { categories } from "@/data/categories";
import type { Product } from "@/data/products";
import {
  CATALOGUE_ALL,
  SORT_OPTIONS,
  countProductsByCategory,
  getTypeOptions,
  parseSortOption,
  queryCatalogue,
  type SortOption,
} from "@/lib/catalogue";
import { cn } from "@/lib/utils";
import { generalWhatsAppLink } from "@/lib/whatsapp";

type ExplorerState = {
  q: string;
  category: string;
  type: string;
  sort: SortOption;
};

/**
 * Filter state lives in the URL query string (`?q=&category=&type=&sort=`)
 * so catalogue views are shareable and work with the header search, category
 * links and browser Back/Forward. `useSyncExternalStore` lets the static page
 * render with the empty server snapshot and pick up the real URL on hydration.
 */
const URL_CHANGE_EVENT = "lrk:catalogue-url-change";

function subscribeToLocation(onChange: () => void) {
  window.addEventListener("popstate", onChange);
  window.addEventListener(URL_CHANGE_EVENT, onChange);
  return () => {
    window.removeEventListener("popstate", onChange);
    window.removeEventListener(URL_CHANGE_EVENT, onChange);
  };
}

function getLocationSearch(): string {
  return window.location.search;
}

function getServerSearch(): string {
  return "";
}

function parseState(search: string, products: readonly Product[]): ExplorerState {
  const params = new URLSearchParams(search);
  const categoryRaw = params.get("category") ?? CATALOGUE_ALL;
  const category = categories.some((c) => c.slug === categoryRaw) ? categoryRaw : CATALOGUE_ALL;
  const validTypes = getTypeOptions(products, category === CATALOGUE_ALL ? null : category);
  const typeRaw = params.get("type") ?? CATALOGUE_ALL;
  return {
    q: params.get("q") ?? "",
    category,
    type: validTypes.includes(typeRaw) ? typeRaw : CATALOGUE_ALL,
    sort: parseSortOption(params.get("sort")),
  };
}

/** Update the query string in place (no history spam) and notify subscribers. */
function replaceSearchParams(products: readonly Product[], mutate: (params: URLSearchParams) => void) {
  const draft = new URLSearchParams(window.location.search);
  mutate(draft);
  const state = parseState(`?${draft.toString()}`, products);
  const next = new URLSearchParams();
  // Keep the raw search text (including trailing spaces while typing).
  if (state.q) next.set("q", state.q);
  if (state.category !== CATALOGUE_ALL) next.set("category", state.category);
  if (state.type !== CATALOGUE_ALL) next.set("type", state.type);
  if (state.sort !== "featured") next.set("sort", state.sort);
  const qs = next.toString();
  window.history.replaceState(
    null,
    "",
    `${window.location.pathname}${qs ? `?${qs}` : ""}`,
  );
  window.dispatchEvent(new Event(URL_CHANGE_EVENT));
}

export function CatalogueExplorer() {
  const search = useSyncExternalStore(subscribeToLocation, getLocationSearch, getServerSearch);
  const { products, samplePricing } = useCatalogue();
  const categoryCounts = useMemo(() => countProductsByCategory(products, categories), [products]);
  const state = useMemo(() => parseState(search, products), [search, products]);

  const result = useMemo(
    () =>
      queryCatalogue(
        { q: state.q, category: state.category, type: state.type, sort: state.sort },
        products,
        categories,
      ),
    [state, products],
  );

  const activeCategory = result.activeCategory;
  const activeCategoryName = activeCategory
    ? categories.find((c) => c.slug === activeCategory)?.name
    : null;
  const typeOptions = useMemo(
    () => getTypeOptions(products, activeCategory),
    [activeCategory, products],
  );

  const hasActiveFilters = Boolean(
    state.q.trim() || activeCategory || result.activeType || state.sort !== "featured",
  );

  function setCategory(slug: string) {
    replaceSearchParams(products, (params) => {
      if (slug === CATALOGUE_ALL) {
        params.delete("category");
      } else {
        params.set("category", slug);
      }
      const type = params.get("type");
      if (type) {
        const validTypes = getTypeOptions(products, slug === CATALOGUE_ALL ? null : slug);
        if (!validTypes.includes(type)) params.delete("type");
      }
    });
  }

  function clearAll() {
    replaceSearchParams(products, (params) => {
      params.delete("q");
      params.delete("category");
      params.delete("type");
      params.delete("sort");
    });
  }

  function clearQuery() {
    replaceSearchParams(products, (params) => {
      params.delete("q");
    });
  }

  function setQuery(value: string) {
    replaceSearchParams(products, (params) => {
      if (value) params.set("q", value);
      else params.delete("q");
    });
  }

  function setType(value: string) {
    replaceSearchParams(products, (params) => {
      if (value === CATALOGUE_ALL) params.delete("type");
      else params.set("type", value);
    });
  }

  function setSort(value: string) {
    replaceSearchParams(products, (params) => {
      if (value === "featured") params.delete("sort");
      else params.set("sort", parseSortOption(value));
    });
  }

  const activeFilterChips: Array<{ key: string; label: string; onRemove: () => void }> = [];
  if (state.q.trim()) {
    activeFilterChips.push({
      key: "q",
      label: `“${state.q.trim()}”`,
      onRemove: clearQuery,
    });
  }
  if (activeCategory && activeCategoryName) {
    activeFilterChips.push({
      key: "category",
      label: activeCategoryName,
      onRemove: () => setCategory(CATALOGUE_ALL),
    });
  }
  if (result.activeType) {
    activeFilterChips.push({
      key: "type",
      label: result.activeType,
      onRemove: () => setType(CATALOGUE_ALL),
    });
  }

  return (
    <div className="grid gap-8 lg:grid-cols-[17rem_minmax(0,1fr)] lg:gap-10">
      {/* Desktop filter sidebar */}
      <aside className="hidden lg:block" aria-label="Catalogue filters">
        <div className="sticky top-28 max-h-[calc(100vh-8.5rem)] overflow-y-auto rounded-[1.5rem] border border-line bg-card p-5 shadow-card">
          <div className="flex items-center justify-between gap-2">
            <h2 className="flex items-center gap-2 font-display text-[0.72rem] font-extrabold uppercase tracking-[0.2em] text-gold-700">
              <SlidersHorizontal className="h-3.5 w-3.5" aria-hidden="true" />
              Filter by category
            </h2>
          </div>
          <div className="mt-4 space-y-1">
            <button
              type="button"
              onClick={() => setCategory(CATALOGUE_ALL)}
              aria-pressed={!activeCategory}
              className={cn(
                "flex w-full items-center justify-between gap-2 rounded-xl px-3 py-2.5 text-left font-display text-[0.84rem] font-bold transition-colors",
                !activeCategory
                  ? "bg-emerald-800 text-ivory-50"
                  : "text-ink-700 hover:bg-ivory-200/80 hover:text-forest-900",
              )}
            >
              <span className="flex items-center gap-2">
                <LayoutGrid className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                All products
              </span>
              <span
                className={cn(
                  "rounded-full px-2 py-0.5 text-[0.66rem] font-semibold tabular-nums",
                  !activeCategory ? "bg-white/10 text-gold-200" : "bg-ivory-200/90 text-ink-500",
                )}
              >
                {products.length}
              </span>
            </button>

            {categories.map((category) => {
              const active = activeCategory === category.slug;
              return (
                <button
                  key={category.slug}
                  type="button"
                  onClick={() => setCategory(category.slug)}
                  aria-pressed={active}
                  className={cn(
                    "flex w-full items-center justify-between gap-2 rounded-xl px-3 py-2.5 text-left text-[0.84rem] leading-snug transition-colors",
                    active
                      ? "bg-emerald-800 font-semibold text-ivory-50"
                      : "font-medium text-ink-700 hover:bg-ivory-200/80 hover:text-forest-900",
                  )}
                >
                  <span>{category.name}</span>
                  <span
                    className={cn(
                      "shrink-0 rounded-full px-2 py-0.5 text-[0.66rem] font-semibold tabular-nums",
                      active ? "bg-white/10 text-gold-200" : "bg-ivory-200/90 text-ink-500",
                    )}
                  >
                    {categoryCounts[category.slug] ?? 0}
                  </span>
                </button>
              );
            })}
          </div>

          <div className="mt-5 rounded-2xl border border-gold-400/40 bg-gold-100/50 p-4">
            <p className="font-display text-[0.68rem] font-extrabold uppercase tracking-[0.18em] text-gold-700">
              Can’t find an item?
            </p>
            <p className="mt-1.5 text-[0.82rem] leading-relaxed text-ink-600">
              We stock a wider range than we can show online. Send us the item name and we’ll check
              for you.
            </p>
            <WhatsAppButton
              href={generalWhatsAppLink()}
              size="sm"
              variant="whatsapp"
              className="mt-3.5 w-full"
            >
              Ask on WhatsApp
            </WhatsAppButton>
          </div>
        </div>
      </aside>

      {/* Main catalogue area */}
      <div className="min-w-0">
        {/* Mobile category chips */}
        <div className="lg:hidden">
          <p className="font-display text-[0.68rem] font-extrabold uppercase tracking-[0.2em] text-gold-700">
            Browse categories
          </p>
          <div className="hide-scrollbar -mx-5 mt-3 flex gap-2 overflow-x-auto px-5 pb-1 sm:-mx-8 sm:px-8">
            <button
              type="button"
              onClick={() => setCategory(CATALOGUE_ALL)}
              aria-pressed={!activeCategory}
              className={cn(
                "inline-flex min-h-10 shrink-0 items-center gap-1.5 rounded-full border px-4 py-2 font-display text-[0.8rem] font-bold transition-colors",
                !activeCategory
                  ? "border-emerald-800 bg-emerald-800 text-ivory-50"
                  : "border-line bg-card text-ink-700",
              )}
            >
              All <span className="text-[0.68rem] font-semibold opacity-70">({products.length})</span>
            </button>
            {categories.map((category) => {
              const active = activeCategory === category.slug;
              return (
                <button
                  key={category.slug}
                  type="button"
                  onClick={() => setCategory(category.slug)}
                  aria-pressed={active}
                  className={cn(
                    "inline-flex min-h-10 shrink-0 items-center gap-1.5 rounded-full border px-4 py-2 font-display text-[0.8rem] font-bold transition-colors",
                    active
                      ? "border-emerald-800 bg-emerald-800 text-ivory-50"
                      : "border-line bg-card text-ink-700",
                  )}
                >
                  {category.shortName}
                  <span className="text-[0.68rem] font-semibold opacity-70">
                    ({categoryCounts[category.slug] ?? 0})
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Toolbar */}
        <div className="mt-6 rounded-[1.5rem] border border-line bg-card p-4 shadow-card sm:p-5 lg:mt-0">
          <div className="grid gap-3 md:grid-cols-12 md:items-end">
            <div className="md:col-span-6">
              <label htmlFor="catalogue-search" className="field-label">
                <span>Search the catalogue</span>
              </label>
              <div className="relative">
                <Search
                  className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-gold-600"
                  aria-hidden="true"
                />
                <input
                  id="catalogue-search"
                  type="search"
                  value={state.q}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder="Product name, code or keyword (e.g. mat, 484, Sujok)"
                  autoComplete="off"
                  spellCheck={false}
                  className="field-input pl-10 pr-10 [&::-webkit-search-cancel-button]:hidden"
                  aria-controls="catalogue-results"
                />
                {state.q && (
                  <button
                    type="button"
                    onClick={clearQuery}
                    aria-label="Clear search text"
                    className="absolute right-2 top-1/2 flex h-8 w-8 -translate-y-1/2 items-center justify-center rounded-full text-ink-500 transition-colors hover:bg-ivory-200 hover:text-forest-900"
                  >
                    <X className="h-4 w-4" aria-hidden="true" />
                  </button>
                )}
              </div>
            </div>

            <div className="md:col-span-3">
              <label htmlFor="catalogue-type" className="field-label">
                <span>Product type</span>
              </label>
              <select
                id="catalogue-type"
                value={state.type === CATALOGUE_ALL ? CATALOGUE_ALL : result.activeType ?? CATALOGUE_ALL}
                onChange={(e) => setType(e.target.value)}
                className="field-input"
              >
                <option value={CATALOGUE_ALL}>All types</option>
                {typeOptions.map((type) => (
                  <option key={type} value={type}>
                    {type}
                  </option>
                ))}
              </select>
            </div>

            <div className="md:col-span-3">
              <label htmlFor="catalogue-sort" className="field-label">
                <span>Sort by</span>
              </label>
              <select
                id="catalogue-sort"
                value={state.sort}
                onChange={(e) => setSort(e.target.value)}
                className="field-input"
              >
                {SORT_OPTIONS.map((option) => (
                  <option key={option.value} value={option.value}>
                    {option.label}
                  </option>
                ))}
              </select>
            </div>
          </div>
        </div>

        {/* Result summary */}
        <div className="mt-6 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <p className="text-[0.86rem] text-ink-600" aria-live="polite" role="status">
            Showing{" "}
            <strong className="font-display font-bold text-forest-900">
              {result.filteredCount}
            </strong>{" "}
            of {products.length} products
            {activeCategoryName ? (
              <>
                {" "}
                in <strong className="font-display font-bold text-forest-900">{activeCategoryName}</strong>
              </>
            ) : null}
            {result.activeType ? (
              <>
                {" "}
                · type <strong className="font-display font-bold text-forest-900">{result.activeType}</strong>
              </>
            ) : null}
          </p>
          {hasActiveFilters && (
            <button
              type="button"
              onClick={clearAll}
              className="inline-flex w-fit items-center gap-1.5 rounded-full border border-line bg-ivory-50 px-3.5 py-1.5 font-display text-[0.74rem] font-bold text-forest-900 transition-colors hover:border-gold-400 hover:bg-white"
            >
              <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
              Clear all filters
            </button>
          )}
        </div>

        {activeFilterChips.length > 0 && (
          <div className="mt-3 flex flex-wrap items-center gap-2" aria-label="Active filters">
            <span className="font-display text-[0.64rem] font-extrabold uppercase tracking-[0.16em] text-ink-400">
              Active
            </span>
            {activeFilterChips.map((chip) => (
              <button
                key={chip.key}
                type="button"
                onClick={chip.onRemove}
                className="inline-flex min-h-8 items-center gap-1.5 rounded-full border border-emerald-800/20 bg-sage-100 px-3 py-1 text-[0.78rem] font-semibold text-forest-900 transition-colors hover:border-emerald-800/40 hover:bg-sage-200"
              >
                {chip.label}
                <X className="h-3.5 w-3.5" aria-hidden="true" />
                <span className="sr-only">Remove filter</span>
              </button>
            ))}
          </div>
        )}

        {/* Results */}
        <div id="catalogue-results" className="mt-6">
          {result.items.length > 0 ? (
            <div className="grid grid-cols-1 gap-4 min-[460px]:grid-cols-2 sm:gap-5 xl:grid-cols-3">
              {result.items.map((product) => (
                <ProductCard key={product.slug} product={product} />
              ))}
            </div>
          ) : (
            <div className="rounded-[1.75rem] border border-dashed border-line-strong bg-card px-6 py-14 text-center sm:py-16">
              <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-sage-100 text-emerald-800">
                <PackageSearch className="h-7 w-7" aria-hidden="true" />
              </div>
              <h2 className="mt-5 font-display text-[1.5rem] font-bold tracking-[-0.025em] text-forest-900">
                No products match these filters
              </h2>
              <p className="mx-auto mt-2.5 max-w-md text-[0.92rem] leading-relaxed text-ink-600">
                Try a shorter search word or remove a filter. We stock a wider range than we can show
                online — send us the item you are looking for and our team will check availability
                for you.
              </p>
              <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
                <button type="button" onClick={clearAll} className="btn btn-primary">
                  <RotateCcw className="h-4 w-4" aria-hidden="true" />
                  Clear all filters
                </button>
                <WhatsAppButton href={generalWhatsAppLink()} variant="outline-dark">
                  Ask on WhatsApp
                </WhatsAppButton>
              </div>
            </div>
          )}
        </div>

        <p className="mt-8 text-center text-[0.8rem] leading-relaxed text-ink-500">
          {samplePricing ? (
            <>
              Sample MRP and giving prices are shown on every product for preview. Final prices,
              availability and delivery details are confirmed by our team on enquiry.
            </>
          ) : (
            <>
              Every product shows its{" "}
              <strong className="font-semibold text-ink-700">MRP and LRK giving price</strong>.
              Availability, bulk pricing and delivery details are confirmed by our team on enquiry.
            </>
          )}
        </p>
      </div>
    </div>
  );
}
