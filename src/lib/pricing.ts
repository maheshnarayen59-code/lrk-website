/**
 * Pure helpers for displaying MRP, LRK's giving price and the resulting saving.
 * All figures are in Indian rupees (₹).
 */

export type ProductPrice = {
  /** Maximum Retail Price, in rupees (₹). */
  mrp: number;
  /** LRK's current giving price, in rupees (₹). */
  price: number;
};

export type PriceBreakdown = {
  mrp: number;
  price: number;
  /** e.g. "₹3,499" */
  mrpLabel: string;
  /** e.g. "₹2,499" */
  priceLabel: string;
  hasDiscount: boolean;
  /** mrp - price, 0 when there is no discount. */
  discountAmount: number;
  /** e.g. "₹1,000" */
  discountAmountLabel: string;
  /** Rounded whole percentage, 0 when there is no discount. */
  discountPercent: number;
};

const inrNumberFormatter = new Intl.NumberFormat("en-IN", { maximumFractionDigits: 2 });

/** Format a rupee amount using Indian digit grouping, e.g. 13499 -> "₹13,499". */
export function formatINR(amount: number): string {
  if (!Number.isFinite(amount)) return "₹0";
  return `₹${inrNumberFormatter.format(amount)}`;
}

/** A usable price must be a positive, finite number. */
export function isValidPrice(amount: number): boolean {
  return Number.isFinite(amount) && amount > 0;
}

/**
 * Turn a stored { mrp, price } pair into everything the UI needs.
 * Returns null when the pair is invalid (non-positive, non-finite or price > MRP)
 * so callers can fall back to "Price on Request" instead of showing bad figures.
 */
export function getPriceBreakdown(pricing: ProductPrice): PriceBreakdown | null {
  const { mrp, price } = pricing;
  if (!isValidPrice(mrp) || !isValidPrice(price) || price > mrp) return null;

  const discountAmount = mrp - price;
  const hasDiscount = discountAmount > 0;

  return {
    mrp,
    price,
    mrpLabel: formatINR(mrp),
    priceLabel: formatINR(price),
    hasDiscount,
    discountAmount,
    discountAmountLabel: formatINR(discountAmount),
    discountPercent: hasDiscount ? Math.round((discountAmount / mrp) * 100) : 0,
  };
}
