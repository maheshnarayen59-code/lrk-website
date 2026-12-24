import { describe, expect, it } from "vitest";
import { getProductPrice } from "@/data/prices";
import { products } from "@/data/products";
import { buildCatalogue, emptyDraft, toDraft, validateDraft } from "@/lib/admin-catalogue";

const categories = [...new Set(products.map((product) => product.category))];
const drafts = products.map((product) => toDraft(product, getProductPrice(product.slug)));

describe("admin catalogue", () => {
  it("round-trips every existing product without changes", () => {
    for (const draft of drafts) expect(validateDraft(draft, categories, false)).toEqual({});
    expect(buildCatalogue(drafts).products).toEqual(products);
  });

  it("rejects a blank product and unsafe image addresses", () => {
    const blank = emptyDraft("new:1", "");
    expect(Object.keys(validateDraft(blank, categories, true)).sort()).toEqual(
      ["category", "description", "image", "mrp", "name", "price", "type"].sort(),
    );
    for (const image of ["javascript:alert(1)", "//evil.example/x.png", "http://a.com/x.png"]) {
      expect(validateDraft({ ...drafts[0], image }, categories, false).image).toBeTruthy();
    }
  });

  it("gives new products a unique web address", () => {
    const copy = { ...drafts[0], slug: "new:1" };
    const slugs = buildCatalogue([drafts[0], copy, { ...copy, slug: "new:2" }]).products.map(
      (product) => product.slug,
    );
    expect(new Set(slugs).size).toBe(3);
  });
});
