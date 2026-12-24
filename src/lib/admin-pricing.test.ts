import { describe, expect, it } from "vitest";
import {
  MAX_PRICE_RUPEES,
  PricingFileError,
  buildCommitMessage,
  buildDraft,
  buildPricingFile,
  findUnknownSlugs,
  getChangedSlugs,
  isRowChanged,
  parseAmountInput,
  parsePricingFile,
  serializePricingFile,
  validatePricingDraft,
  type PricingDraft,
  type PricingFileData,
} from "@/lib/admin-pricing";

const SLUGS = ["product-a", "product-b", "product-c"];

const validFile: PricingFileData = {
  samplePricing: true,
  prices: {
    "product-a": { mrp: 3499, price: 2499 },
    "product-b": { mrp: 999, price: 649 },
    "product-c": { mrp: 599, price: 399 },
  },
};

function validDraft(): PricingDraft {
  return buildDraft(validFile, SLUGS);
}

describe("parsePricingFile", () => {
  it("parses a valid price file with the preview flag and numeric prices", () => {
    const text = serializePricingFile(validFile, SLUGS);
    expect(parsePricingFile(text)).toEqual(validFile);
  });

  it("round-trips serialized JSON with one product per line", () => {
    const text = serializePricingFile(validFile, SLUGS);
    const lines = text.trimEnd().split("\n");
    expect(lines[0]).toBe("{");
    expect(lines[1]).toBe('  "samplePricing": true,');
    expect(lines[2]).toBe('  "prices": {');
    expect(lines[3]).toBe('    "product-a": { "mrp": 3499, "price": 2499 },');
    expect(lines[4]).toBe('    "product-b": { "mrp": 999, "price": 649 },');
    expect(lines[5]).toBe('    "product-c": { "mrp": 599, "price": 399 }');
    expect(lines[6]).toBe("  }");
    expect(lines[7]).toBe("}");
    expect(text.endsWith("\n")).toBe(true);
    expect(parsePricingFile(text).prices["product-c"]).toEqual({ mrp: 599, price: 399 });
  });

  it("rejects malformed JSON, non-objects and missing fields with clear errors", () => {
    expect(() => parsePricingFile("{ not json")).toThrow(PricingFileError);
    expect(() => parsePricingFile("[]")).toThrow(/must contain a JSON object/);
    expect(() => parsePricingFile('{"prices":{}}')).toThrow(/samplePricing/);
    expect(() => parsePricingFile('{"samplePricing":"true","prices":{}}')).toThrow(
      /samplePricing/,
    );
    expect(() => parsePricingFile('{"samplePricing":true}')).toThrow(/prices/);
    expect(() =>
      parsePricingFile('{"samplePricing":true,"prices":{"a":{"mrp":"3499","price":2499}}}'),
    ).toThrow(/numeric/);
    expect(() =>
      parsePricingFile('{"samplePricing":true,"prices":{"a":{"mrp":3499}}}'),
    ).toThrow(/numeric/);
    expect(() =>
      parsePricingFile('{"samplePricing":true,"prices":{"a":{"mrp":3499,"price":null}}}'),
    ).toThrow(/numeric/);
  });

  it("keeps raw numbers so the row validator can report per-field problems", () => {
    const data = parsePricingFile(
      '{"samplePricing":true,"prices":{"a":{"mrp":3499.5,"price":0}}}',
    );
    expect(data.prices.a).toEqual({ mrp: 3499.5, price: 0 });
  });
});

describe("parseAmountInput", () => {
  it("accepts whole rupees from 1 up to the editor cap", () => {
    expect(parseAmountInput("1")).toBe(1);
    expect(parseAmountInput(" 3499 ")).toBe(3499);
    expect(parseAmountInput(String(MAX_PRICE_RUPEES))).toBe(MAX_PRICE_RUPEES);
  });

  it("rejects blank, zero, negative, decimal, over-cap and non-numeric input", () => {
    for (const value of [
      "",
      "   ",
      "0",
      "-50",
      "3499.5",
      "1,999",
      "₹2499",
      "abc",
      "12a",
      "10000000",
      "1e3",
    ]) {
      expect(parseAmountInput(value), JSON.stringify(value)).toBeNull();
    }
  });
});

describe("validatePricingDraft", () => {
  it("accepts a complete discounted draft in preview mode", () => {
    const result = validatePricingDraft(SLUGS, validDraft(), true);
    expect(result.isValid).toBe(true);
    expect(result.errorCount).toBe(0);
    expect(result.rowErrors).toEqual({});
    expect(result.prices).toEqual(validFile.prices);
  });

  it("requires both amounts and flags missing or malformed values per field", () => {
    const draft = validDraft();
    draft["product-a"] = { mrp: "", price: "" };
    draft["product-b"] = { mrp: "12.5", price: "0" };
    delete draft["product-c"];

    const result = validatePricingDraft(SLUGS, draft, true);
    expect(result.isValid).toBe(false);
    expect(result.errorCount).toBe(3);
    expect(result.rowErrors["product-a"]).toEqual({
      mrp: "Enter the MRP.",
      price: "Enter the giving price.",
    });
    expect(result.rowErrors["product-b"]?.mrp).toMatch(/whole rupees/);
    expect(result.rowErrors["product-b"]?.price).toMatch(/whole rupees/);
    expect(result.rowErrors["product-c"]).toEqual({
      mrp: "Enter the MRP.",
      price: "Enter the giving price.",
    });
    expect(result.prices).toEqual({});
  });

  it("rejects a giving price above MRP in both modes", () => {
    for (const samplePricing of [true, false]) {
      const draft = validDraft();
      draft["product-a"] = { mrp: "1000", price: "1500" };
      const result = validatePricingDraft(SLUGS, draft, samplePricing);
      expect(result.isValid).toBe(false);
      expect(result.rowErrors["product-a"]).toEqual({
        price: "Giving price cannot be more than MRP.",
      });
      expect(result.prices["product-a"]).toBeUndefined();
    }
  });

  it("allows selling at MRP only when preview mode is off", () => {
    const draft = validDraft();
    draft["product-a"] = { mrp: "2000", price: "2000" };

    const preview = validatePricingDraft(SLUGS, draft, true);
    expect(preview.isValid).toBe(false);
    expect(preview.rowErrors["product-a"]?.price).toMatch(/Preview mode needs a discount/);

    const final = validatePricingDraft(SLUGS, draft, false);
    expect(final.isValid).toBe(true);
    expect(final.prices["product-a"]).toEqual({ mrp: 2000, price: 2000 });
  });

  it("only returns parsed prices for rows without errors", () => {
    const draft = validDraft();
    draft["product-b"].price = "1000";
    const result = validatePricingDraft(SLUGS, draft, true);
    expect(result.isValid).toBe(false);
    expect(result.errorCount).toBe(1);
    expect(Object.keys(result.prices)).toEqual(["product-a", "product-c"]);
  });
});

describe("draft comparison", () => {
  it("flags rows whose trimmed values differ from the baseline", () => {
    expect(isRowChanged({ mrp: 3499, price: 2499 }, { mrp: " 3499 ", price: "2499" })).toBe(
      false,
    );
    expect(isRowChanged({ mrp: 3499, price: 2499 }, { mrp: "3499", price: "2000" })).toBe(true);
    expect(isRowChanged(undefined, { mrp: "", price: "" })).toBe(false);
    expect(isRowChanged(undefined, { mrp: "100", price: "" })).toBe(true);
    expect(isRowChanged({ mrp: 3499, price: 2499 }, undefined)).toBe(true);
  });

  it("lists changed slugs and ignores unchanged rows", () => {
    const draft = validDraft();
    expect(getChangedSlugs(validFile, draft, SLUGS)).toEqual([]);

    draft["product-c"].price = "299";
    draft["product-b"].mrp = "1,099";
    expect(getChangedSlugs(validFile, draft, SLUGS)).toEqual(["product-b", "product-c"]);
  });

  it("builds a draft in catalogue order and leaves missing products blank", () => {
    const partial: PricingFileData = {
      samplePricing: true,
      prices: { "product-c": { mrp: 599, price: 399 } },
    };
    expect(buildDraft(partial, SLUGS)).toEqual({
      "product-a": { mrp: "", price: "" },
      "product-b": { mrp: "", price: "" },
      "product-c": { mrp: "599", price: "399" },
    });
  });
});

describe("buildPricingFile and helpers", () => {
  it("rejects drafts with errors", () => {
    const draft = validDraft();
    draft["product-a"].mrp = "";
    expect(() => buildPricingFile(SLUGS, draft, true)).toThrow(PricingFileError);
  });

  it("builds only the known products with the chosen preview flag", () => {
    const draft = validDraft();
    draft["product-a"] = { mrp: "3000", price: "3000" };
    draft["unknown-product" as string] = { mrp: "100", price: "50" };

    const built = buildPricingFile(SLUGS, draft, false);
    expect(built.samplePricing).toBe(false);
    expect(Object.keys(built.prices)).toEqual(SLUGS);
    expect(built.prices["product-a"]).toEqual({ mrp: 3000, price: 3000 });
  });

  it("finds price-file entries that are not in the catalogue", () => {
    const withOrphans: PricingFileData = {
      samplePricing: true,
      prices: { ...validFile.prices, "zzz-orphan": { mrp: 10, price: 5 }, "aaa-orphan": { mrp: 1, price: 1 } },
    };
    expect(findUnknownSlugs(withOrphans, SLUGS)).toEqual(["aaa-orphan", "zzz-orphan"]);
    expect(findUnknownSlugs(validFile, SLUGS)).toEqual([]);
  });

  it("summarises price and preview-mode changes in the commit message", () => {
    expect(buildCommitMessage(validFile, validFile, SLUGS)).toBe("LRK admin: price list saved");

    const oneChange: PricingFileData = {
      ...validFile,
      prices: { ...validFile.prices, "product-a": { mrp: 3499, price: 2799 } },
    };
    expect(buildCommitMessage(validFile, oneChange, SLUGS)).toBe("LRK admin: 1 price updated");

    const final: PricingFileData = {
      samplePricing: false,
      prices: {
        ...validFile.prices,
        "product-a": { mrp: 3499, price: 3499 },
        "product-c": { mrp: 599, price: 599 },
      },
    };
    expect(buildCommitMessage(validFile, final, SLUGS)).toBe(
      "LRK admin: 2 prices updated; preview mode off (final prices)",
    );

    const previewOn: PricingFileData = { ...validFile, samplePricing: false };
    expect(buildCommitMessage(previewOn, validFile, SLUGS)).toBe(
      "LRK admin: preview mode on (sample prices)",
    );
  });
});
