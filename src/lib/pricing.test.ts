import { describe, expect, it } from "vitest";
import {
  formatINR,
  getPriceBreakdown,
  isValidPrice,
  type ProductPrice,
} from "@/lib/pricing";

describe("formatINR", () => {
  it("formats whole rupees with Indian digit grouping", () => {
    expect(formatINR(999)).toBe("₹999");
    expect(formatINR(2499)).toBe("₹2,499");
    expect(formatINR(13499)).toBe("₹13,499");
    expect(formatINR(125000)).toBe("₹1,25,000");
  });

  it("keeps up to two decimals only when needed and handles bad input", () => {
    expect(formatINR(499.5)).toBe("₹499.5");
    expect(formatINR(499.25)).toBe("₹499.25");
    expect(formatINR(0)).toBe("₹0");
    expect(formatINR(Number.NaN)).toBe("₹0");
  });
});

describe("isValidPrice", () => {
  it("accepts positive finite numbers only", () => {
    expect(isValidPrice(1)).toBe(true);
    expect(isValidPrice(2499.5)).toBe(true);
    expect(isValidPrice(0)).toBe(false);
    expect(isValidPrice(-10)).toBe(false);
    expect(isValidPrice(Number.NaN)).toBe(false);
    expect(isValidPrice(Number.POSITIVE_INFINITY)).toBe(false);
  });
});

describe("getPriceBreakdown", () => {
  it("computes the saving and rounded discount percentage", () => {
    const breakdown = getPriceBreakdown({ mrp: 3499, price: 2499 });
    expect(breakdown).toEqual({
      mrp: 3499,
      price: 2499,
      mrpLabel: "₹3,499",
      priceLabel: "₹2,499",
      hasDiscount: true,
      discountAmount: 1000,
      discountAmountLabel: "₹1,000",
      discountPercent: 29,
    });
  });

  it("rounds the discount percentage to the nearest whole number", () => {
    // 500 / 1299 = 38.49% -> 38%
    expect(getPriceBreakdown({ mrp: 1299, price: 799 })?.discountPercent).toBe(38);
    // 500 / 1299 = 38.49% ; 400 / 1099 = 36.39% -> 36%
    expect(getPriceBreakdown({ mrp: 1099, price: 699 })?.discountPercent).toBe(36);
    // 250 / 599 = 41.73% -> 42%
    expect(getPriceBreakdown({ mrp: 599, price: 349 })?.discountPercent).toBe(42);
  });

  it("reports no discount when the giving price equals the MRP", () => {
    const breakdown = getPriceBreakdown({ mrp: 999, price: 999 });
    expect(breakdown).toMatchObject({
      hasDiscount: false,
      discountAmount: 0,
      discountAmountLabel: "₹0",
      discountPercent: 0,
    });
  });

  it("returns null for invalid price pairs instead of showing bad figures", () => {
    const invalid: ProductPrice[] = [
      { mrp: 0, price: 0 },
      { mrp: 999, price: 0 },
      { mrp: -100, price: 50 },
      { mrp: 999, price: 1200 },
      { mrp: 999, price: Number.NaN },
      { mrp: Number.POSITIVE_INFINITY, price: 500 },
    ];
    for (const pricing of invalid) {
      expect(getPriceBreakdown(pricing), JSON.stringify(pricing)).toBeNull();
    }
  });
});
