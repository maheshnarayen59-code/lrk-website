import { describe, expect, it } from "vitest";
import { categories } from "@/data/categories";
import { products } from "@/data/products";
import {
  CATALOGUE_ALL,
  SORT_OPTIONS,
  countProductsByCategory,
  filterProducts,
  getTypeOptions,
  groupProductsByCategory,
  parseSortOption,
  queryCatalogue,
  quickSearch,
  searchProducts,
  sortProducts,
} from "@/lib/catalogue";

describe("catalogue search", () => {
  it("returns every product for an empty or whitespace query", () => {
    expect(searchProducts(products, "")).toHaveLength(products.length);
    expect(searchProducts(products, "   ")).toHaveLength(products.length);
  });

  it("matches product names case-insensitively (including category words)", () => {
    const results = searchProducts(products, "ACUPRESSURE MAT");
    expect(results.length).toBeGreaterThan(1);
    expect(results.map((p) => p.slug)).toContain("acupressure-mat-i-super-copper");
    expect(results.map((p) => p.slug)).toContain("acupressure-mat-vii-wooden");
    for (const product of results) {
      const categoryName = categories.find((c) => c.slug === product.category)?.name ?? "";
      const haystack = `${product.name} ${product.description} ${categoryName} ${(product.keywords ?? []).join(" ")}`.toLowerCase();
      expect(haystack, product.slug).toContain("mat");
    }
  });

  it("finds a product by its catalogue code", () => {
    const withCode = products.find((p) => p.code && /^\d+$/.test(p.code));
    expect(withCode).toBeDefined();
    const results = searchProducts(products, withCode!.code!);
    expect(results.map((p) => p.slug)).toContain(withCode!.slug);
  });

  it("requires every token to match (e.g. 'tens 10')", () => {
    const results = searchProducts(products, "tens 10");
    expect(results.length).toBeGreaterThan(0);
    expect(
      results.every((p) =>
        `${p.name} ${p.description} ${(p.keywords ?? []).join(" ")}`.toLowerCase().includes("tens"),
      ),
    ).toBe(true);
  });

  it("returns nothing for gibberish queries", () => {
    expect(searchProducts(products, "zzzznotaproduct")).toHaveLength(0);
  });

  it("matches category names through the category lookup", () => {
    const results = searchProducts(products, "publications", categories);
    expect(results.length).toBeGreaterThan(0);
    expect(results.every((p) => p.category === "books-publications")).toBe(true);
  });
});

describe("catalogue filters", () => {
  it("filters by a valid category", () => {
    const filtered = filterProducts(products, { category: "acupuncture-products" });
    expect(filtered.length).toBeGreaterThan(0);
    expect(filtered.every((p) => p.category === "acupuncture-products")).toBe(true);
  });

  it("treats 'all' as no category filter and an unmatched slug as an empty match", () => {
    expect(filterProducts(products, { category: CATALOGUE_ALL })).toHaveLength(products.length);
    expect(filterProducts(products, { category: "does-not-exist" })).toHaveLength(0);
  });

  it("filters by type within a category", () => {
    const types = getTypeOptions(products, "acupressure-instruments");
    expect(types.length).toBeGreaterThan(1);
    expect([...types].sort((a, b) => a.localeCompare(b))).toEqual(types);
    const filtered = filterProducts(products, {
      category: "acupressure-instruments",
      type: types[0],
    });
    expect(filtered.length).toBeGreaterThan(0);
    expect(filtered.every((p) => p.type === types[0])).toBe(true);
  });

  it("returns sorted, unique type options", () => {
    const allTypes = getTypeOptions(products, null);
    expect(new Set(allTypes).size).toBe(allTypes.length);
    expect(allTypes).toEqual([...allTypes].sort((a, b) => a.localeCompare(b)));
  });
});

describe("catalogue sorting", () => {
  it("sorts names A–Z and Z–A", () => {
    const asc = sortProducts(products, "name-asc");
    const desc = sortProducts(products, "name-desc");
    expect(asc[0].name.localeCompare(asc[asc.length - 1].name, "en", { sensitivity: "base" })).toBeLessThanOrEqual(0);
    expect(desc[0].name.localeCompare(desc[desc.length - 1].name, "en", { sensitivity: "base" })).toBeGreaterThanOrEqual(0);
    expect(asc).toHaveLength(products.length);
    expect(desc).toHaveLength(products.length);
  });

  it("sorts by numeric catalogue code with missing codes last", () => {
    const sorted = sortProducts(products, "code");
    const coded = sorted.filter((p) => p.code);
    const numeric = coded.filter((p) => /^\d+$/.test(p.code!)).map((p) => Number(p.code));
    expect(numeric).toEqual([...numeric].sort((a, b) => a - b));
    const firstMissing = sorted.findIndex((p) => !p.code);
    if (firstMissing !== -1) {
      expect(sorted.slice(firstMissing).every((p) => !p.code)).toBe(true);
    }
  });

  it("does not mutate the input array", () => {
    const original = products.slice(0, 5);
    const snapshot = original.map((p) => p.slug);
    sortProducts(original, "name-desc");
    expect(original.map((p) => p.slug)).toEqual(snapshot);
  });

  it("falls back to featured order for unknown sorts", () => {
    expect(parseSortOption("not-a-sort")).toBe("featured");
    expect(parseSortOption(null)).toBe("featured");
    expect(parseSortOption("name-asc")).toBe("name-asc");
    expect(SORT_OPTIONS.map((o) => o.value)).toContain("category");
  });
});

describe("queryCatalogue", () => {
  it("returns the full catalogue by default", () => {
    const result = queryCatalogue({});
    expect(result.items).toHaveLength(products.length);
    expect(result.total).toBe(products.length);
    expect(result.filteredCount).toBe(products.length);
    expect(result.activeCategory).toBeNull();
    expect(result.activeType).toBeNull();
    expect(result.sort).toBe("featured");
  });

  it("applies search, category and sort together", () => {
    const result = queryCatalogue({
      q: "mat",
      category: "acupressure-instruments",
      sort: "name-asc",
    });
    expect(result.activeCategory).toBe("acupressure-instruments");
    expect(result.items.length).toBeGreaterThan(0);
    expect(result.items.every((p) => p.category === "acupressure-instruments")).toBe(true);
    const names = result.items.map((p) => p.name);
    expect(names).toEqual([...names].sort((a, b) => a.localeCompare(b, "en", { sensitivity: "base" })));
  });

  it("ignores an unknown category or a type that does not exist in the chosen category", () => {
    const unknownCategory = queryCatalogue({ category: "not-real" });
    expect(unknownCategory.activeCategory).toBeNull();
    expect(unknownCategory.items).toHaveLength(products.length);

    const mismatchedType = queryCatalogue({
      category: "books-publications",
      type: "TENS Units",
    });
    expect(mismatchedType.activeCategory).toBe("books-publications");
    expect(mismatchedType.activeType).toBeNull();
    expect(mismatchedType.items.every((p) => p.category === "books-publications")).toBe(true);
  });

  it("accepts a valid category + type pair", () => {
    const type = getTypeOptions(products, "cupping-hijama")[0];
    const result = queryCatalogue({ category: "cupping-hijama", type });
    expect(result.activeType).toBe(type);
    expect(result.items.length).toBeGreaterThan(0);
    expect(result.items.every((p) => p.category === "cupping-hijama" && p.type === type)).toBe(true);
  });

  it("returns an empty list (not an error) for a category with no listed products", () => {
    const empty = categories.find((c) => !products.some((p) => p.category === c.slug));
    expect(empty).toBeDefined();
    const result = queryCatalogue({ category: empty!.slug });
    expect(result.items).toHaveLength(0);
    expect(result.filteredCount).toBe(0);
  });
});

describe("grouping and counts", () => {
  it("counts products per category and totals to the catalogue size", () => {
    const counts = countProductsByCategory(products, categories);
    const total = Object.values(counts).reduce((sum, n) => sum + n, 0);
    expect(total).toBe(products.length);
    for (const category of categories) {
      const expected = products.filter((p) => p.category === category.slug).length;
      expect(counts[category.slug]).toBe(expected);
    }
  });

  it("groups only categories that have listed products, in category order", () => {
    const groups = groupProductsByCategory(products, categories);
    expect(groups.length).toBeGreaterThan(0);
    expect(groups.every((g) => g.items.length > 0)).toBe(true);
    const order = groups.map((g) => categories.findIndex((c) => c.slug === g.category.slug));
    expect(order).toEqual([...order].sort((a, b) => a - b));
    expect(groups.reduce((sum, g) => sum + g.items.length, 0)).toBe(products.length);
  });

  it("quickSearch returns limited products and matching categories", () => {
    const empty = quickSearch("   ");
    expect(empty.products).toEqual([]);
    expect(empty.categories).toEqual([]);

    const sujok = quickSearch("sujok", { limit: 3 });
    expect(sujok.products.length).toBeLessThanOrEqual(3);
    expect(sujok.categories.some((c) => c.slug === "sujok-acupressure-instruments")).toBe(true);
  });
});
