import type { Category } from "@/data/categories";
import { categories as allCategories } from "@/data/categories";
import type { Product } from "@/data/products";
import { products as allProducts } from "@/data/products";

export type SortOption = "featured" | "name-asc" | "name-desc" | "category" | "code";

export const SORT_OPTIONS: { value: SortOption; label: string }[] = [
  { value: "featured", label: "Featured first" },
  { value: "name-asc", label: "Name: A to Z" },
  { value: "name-desc", label: "Name: Z to A" },
  { value: "category", label: "Category" },
  { value: "code", label: "Catalogue code" },
];

export const CATALOGUE_ALL = "all";

export type CatalogueQuery = {
  q?: string;
  category?: string;
  type?: string;
  sort?: string;
};

export function normaliseText(value: string): string {
  return value
    .toLowerCase()
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[’']/g, "")
    .replace(/[^a-z0-9]+/g, " ")
    .trim();
}

export function parseSortOption(value: string | undefined | null): SortOption {
  return SORT_OPTIONS.some((o) => o.value === value) ? (value as SortOption) : "featured";
}

/**
 * Token-based catalogue search across product name, code, type, category,
 * keywords and description. Every token must match at least one field, so
 * "tens 10" and "mat copper" behave as expected.
 */
export function searchProducts(
  products: readonly Product[],
  query: string,
  categories: readonly Category[] = allCategories,
): Product[] {
  const tokens = normaliseText(query).split(" ").filter(Boolean);
  if (tokens.length === 0) return [...products];

  const categoryNames = new Map(categories.map((c) => [c.slug, c.name]));

  return products.filter((product) => {
    const haystack = normaliseText(
      [
        product.name,
        product.code ?? "",
        product.type,
        product.category,
        categoryNames.get(product.category) ?? "",
        product.description,
        ...(product.keywords ?? []),
        ...(product.details ?? []),
      ].join(" "),
    );
    return tokens.every((token) => haystack.includes(token));
  });
}

export function filterProducts(
  products: readonly Product[],
  filters: { category?: string; type?: string },
): Product[] {
  const category = filters.category && filters.category !== CATALOGUE_ALL ? filters.category : null;
  const type = filters.type && filters.type !== CATALOGUE_ALL ? filters.type : null;
  return products.filter((p) => {
    if (category && p.category !== category) return false;
    if (type && p.type !== type) return false;
    return true;
  });
}

export function sortProducts(products: readonly Product[], sort: SortOption): Product[] {
  const list = [...products];
  const byName = (a: Product, b: Product) => a.name.localeCompare(b.name, "en", { sensitivity: "base" });

  switch (sort) {
    case "name-asc":
      return list.sort(byName);
    case "name-desc":
      return list.sort((a, b) => byName(b, a));
    case "category": {
      const order = new Map(allCategories.map((c, i) => [c.slug, i]));
      return list.sort((a, b) => {
        const diff = (order.get(a.category) ?? 99) - (order.get(b.category) ?? 99);
        return diff !== 0 ? diff : byName(a, b);
      });
    }
    case "code":
      return list.sort((a, b) => {
        const aCode = a.code ?? "zzzz";
        const bCode = b.code ?? "zzzz";
        return aCode.localeCompare(bCode, "en", { numeric: true, sensitivity: "base" });
      });
    case "featured":
    default: {
      // Default order is the curated catalogue order in products.ts, which
      // already places highlighted items within their categories.
      return list;
    }
  }
}

export type CatalogueResult = {
  items: Product[];
  total: number;
  filteredCount: number;
  activeCategory: string | null;
  activeType: string | null;
  sort: SortOption;
  query: string;
};

export function queryCatalogue(
  query: CatalogueQuery,
  products: readonly Product[] = allProducts,
  categories: readonly Category[] = allCategories,
): CatalogueResult {
  const q = (query.q ?? "").trim();
  const categorySlug = query.category && query.category !== CATALOGUE_ALL ? query.category : null;
  const activeCategory = categories.some((c) => c.slug === categorySlug) ? categorySlug : null;
  const typeValue = query.type && query.type !== CATALOGUE_ALL ? query.type : null;
  const activeType = typeValue && products.some((p) => p.type === typeValue) ? typeValue : null;
  const sort = parseSortOption(query.sort);

  const searched = searchProducts(products, q, categories);
  const byCategory = filterProducts(searched, { category: activeCategory ?? undefined });
  // Type options depend on the chosen category (or all), not on the text query.
  const typePool = filterProducts(products, { category: activeCategory ?? undefined });
  const activeTypeValid = activeType && typePool.some((p) => p.type === activeType) ? activeType : null;
  const filtered = activeTypeValid
    ? byCategory.filter((p) => p.type === activeTypeValid)
    : byCategory;
  const items = sortProducts(filtered, sort);

  return {
    items,
    total: products.length,
    filteredCount: items.length,
    activeCategory,
    activeType: activeTypeValid,
    sort,
    query: q,
  };
}

export function getTypeOptions(
  products: readonly Product[],
  categorySlug: string | null,
): string[] {
  const pool = filterProducts(products, { category: categorySlug ?? undefined });
  return Array.from(new Set(pool.map((p) => p.type))).sort((a, b) => a.localeCompare(b));
}

export function countProductsByCategory(
  products: readonly Product[],
  categories: readonly Category[] = allCategories,
): Record<string, number> {
  const counts: Record<string, number> = Object.fromEntries(categories.map((c) => [c.slug, 0]));
  for (const product of products) {
    counts[product.category] = (counts[product.category] ?? 0) + 1;
  }
  return counts;
}

export function groupProductsByCategory(
  products: readonly Product[],
  categories: readonly Category[] = allCategories,
): Array<{ category: Category; items: Product[] }> {
  return categories
    .map((category) => ({
      category,
      items: products.filter((p) => p.category === category.slug),
    }))
    .filter((group) => group.items.length > 0);
}

/** High-level search suggestions used by the header search dialog. */
export function quickSearch(
  query: string,
  options: { limit?: number; products?: readonly Product[] } = {},
): { products: Product[]; categories: Category[] } {
  const limit = options.limit ?? 5;
  const trimmed = query.trim();
  if (!trimmed) return { products: [], categories: [] };

  return {
    products: searchProducts(options.products ?? allProducts, trimmed).slice(0, limit),
    categories: allCategories
      .filter((c) => {
        const hay = normaliseText(`${c.name} ${c.shortName} ${c.summary} ${c.subgroups.join(" ")}`);
        return normaliseText(trimmed)
          .split(" ")
          .filter(Boolean)
          .every((t) => hay.includes(t));
      })
      .slice(0, 3),
  };
}
