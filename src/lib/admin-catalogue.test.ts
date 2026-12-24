import { describe, expect, it } from "vitest";
import { getProductPrice } from "@/data/prices";
import { products } from "@/data/products";
import {
  buildCatalogue,
  buildCategoryOverrides,
  emptyDraft,
  parseCategoryImagesFile,
  serializeCategoryImagesFile,
  toDraft,
  validateCategoryImage,
  validateDraft,
  type UploadMap,
} from "@/lib/admin-catalogue";
import { isValidImageUrl } from "@/lib/images";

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

  it("accepts a newly picked photo only when its upload is present", () => {
    const path = "/images/products/new-photo.webp";
    const uploads: UploadMap = { [path]: { data: "AAAA", mime: "image/webp" } };
    const pending = { ...drafts[0], image: `upload:${path}` };

    expect(validateDraft(pending, categories, false, uploads)).toEqual({});
    expect(validateDraft(pending, categories, false).image).toBeTruthy();
    expect(buildCatalogue([pending], uploads).products[0].image).toBe(path);
    expect(buildCatalogue([pending], uploads).products[0].imageAlt).toBe(drafts[0].imageAlt);
  });
});

describe("category pictures", () => {
  const builtIn = {
    "acupressure-instruments": { image: "/images/categories/instruments.webp", imageAlt: "" },
    "sujok-acupressure-instruments": {
      image: "/images/categories/sujok.webp",
      imageAlt: "Sujok tools",
    },
  };
  const uploads: UploadMap = {
    "/images/categories/new.webp": { data: "AAAA", mime: "image/webp" },
  };

  it("validates a picture link or pending upload", () => {
    expect(
      validateCategoryImage({ image: "/images/categories/new.webp", imageAlt: "" }, {}),
    ).toEqual({});
    expect(
      validateCategoryImage({ image: "upload:/images/categories/new.webp", imageAlt: "" }, uploads),
    ).toEqual({});
    expect(
      validateCategoryImage({ image: "upload:/images/categories/new.webp", imageAlt: "" }, {}).image,
    ).toBeTruthy();
    expect(validateCategoryImage({ image: "", imageAlt: "" }, {}).image).toBeTruthy();
    expect(validateCategoryImage({ image: "http://a.com/x.png", imageAlt: "" }, {}).image).toBeTruthy();
    expect(validateCategoryImage({ image: "/x.webp", imageAlt: "x".repeat(201) }, {}).imageAlt).toBeTruthy();
  });

  it("stores only categories that differ from the built-in pictures", () => {
    expect(
      buildCategoryOverrides(
        [
          { slug: "acupressure-instruments", image: builtIn["acupressure-instruments"].image, imageAlt: "" },
          {
            slug: "sujok-acupressure-instruments",
            image: builtIn["sujok-acupressure-instruments"].image,
            imageAlt: builtIn["sujok-acupressure-instruments"].imageAlt,
          },
        ],
        {},
        builtIn,
      ),
    ).toEqual({});

    expect(
      buildCategoryOverrides(
        [
          {
            slug: "acupressure-instruments",
            image: "upload:/images/categories/new.webp",
            imageAlt: "Instruments display",
          },
          { slug: "sujok-acupressure-instruments", image: "/images/categories/sujok.webp", imageAlt: "New alt" },
        ],
        uploads,
        builtIn,
      ),
    ).toEqual({
      "acupressure-instruments": {
        image: "/images/categories/new.webp",
        imageAlt: "Instruments display",
      },
      "sujok-acupressure-instruments": { imageAlt: "New alt" },
    });

    expect(
      buildCategoryOverrides(
        [{ slug: "acupressure-instruments", image: "upload:/images/categories/new.webp", imageAlt: "" }],
        uploads,
        builtIn,
      ),
    ).toEqual({ "acupressure-instruments": { image: "/images/categories/new.webp" } });
  });

  it("round-trips content/categories.json and rejects malformed files", () => {
    const overrides = {
      "acupressure-instruments": { image: "/images/categories/new.webp", imageAlt: "Instruments" },
    };
    const text = serializeCategoryImagesFile(overrides);
    expect(parseCategoryImagesFile(text)).toEqual(overrides);
    expect(parseCategoryImagesFile('{"categoryImages": {}}')).toEqual({});

    for (const bad of ["not json", "[]", '{"categoryImages": []}', '{"categoryImages": null}']) {
      expect(() => parseCategoryImagesFile(bad)).toThrow();
    }
  });
});

describe("image address rules", () => {
  it("accepts https links and local picture paths only", () => {
    for (const url of ["https://res.cloudinary.com/demo/image.webp", "/images/categories/a.webp"]) {
      expect(isValidImageUrl(url), url).toBe(true);
    }
    for (const url of [
      "http://example.com/a.jpg",
      "javascript:alert(1)",
      "//evil.example/a.png",
      "/a b.png",
      "https://example.com/a b.png",
      'https://example.com/a"b.png',
      "",
    ]) {
      expect(isValidImageUrl(url), JSON.stringify(url)).toBe(false);
    }
  });
});
