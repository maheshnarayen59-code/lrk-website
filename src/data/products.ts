/**
 * LRK catalogue product records.
 *
 * Phase 1 rules:
 * - No prices, stock quantities, ratings or reviews are stored on the product
 *   records. Prices live separately in ./prices.ts (currently sample figures),
 *   so the catalogue records stay neutral and factual.
 * - `code` is the reference printed in the LRK catalogue (not a live SKU).
 * - Descriptions are neutral and factual. No medical or therapeutic outcome
 *   claims are made anywhere in this data.
 * - The records live in content/products.json. The owner adds, edits and
 *   removes products at /priceupdate/; no component changes are required.
 */

import productData from "../../content/products.json";

export type Product = {
  slug: string;
  name: string;
  /** Catalogue reference printed in the LRK catalogue, if any. */
  code?: string;
  category: string;
  /** Used by the "Product type" filter. */
  type: string;
  image: string;
  imageAlt: string;
  /** Short factual description shown on cards and detail pages. */
  description: string;
  /** Verified catalogue details (sizes, counts, set contents) if known. */
  details?: string[];
  /** Highlighted on the home page. */
  featured?: boolean;
  /** Search synonyms / alternative names to improve catalogue search. */
  keywords?: string[];
};

export const products: Product[] = productData;

export const productBySlug: Record<string, Product> = Object.fromEntries(
  products.map((p) => [p.slug, p]),
);

export function getProduct(slug: string): Product | undefined {
  return productBySlug[slug];
}

export function getProductsByCategory(categorySlug: string): Product[] {
  return products.filter((p) => p.category === categorySlug);
}

export function getFeaturedProducts(): Product[] {
  return products.filter((p) => p.featured);
}

/** Hero mosaic — six real catalogue products, in display order. */
export const heroProductSlugs = [
  "acupressure-mat-i-super-copper",
  "acupressure-slipper-unisex",
  "acs-sujok-ring-ball-7-colour",
  "magnetic-back-belly-belt-551",
  "acs-tens-10-channel-stimulator",
  "vacuum-cupping-set-6-loose",
] as const;

/** Short labels for the hero tiles, each tied to the product name it was written for. */
const heroShortCaptions: Record<string, { name: string; caption: string }> = {
  "acupressure-mat-i-super-copper": {
    name: "Acupressure Mat I – Super with Copper",
    caption: "Acupressure mat",
  },
  "acupressure-slipper-unisex": {
    name: "Acupressure Slipper – Unisex",
    caption: "Acupressure slippers",
  },
  "acs-sujok-ring-ball-7-colour": {
    name: "LRK Sujok Ring Ball – 7 Colour",
    caption: "Sujok ring ball",
  },
  "magnetic-back-belly-belt-551": {
    name: "LRK Magnetic Back & Belly Belt – 12 Magnet",
    caption: "Magnetic belt",
  },
  "acs-tens-10-channel-stimulator": {
    name: "LRK TENS 10 Channel Stimulator",
    caption: "TENS stimulator",
  },
  "vacuum-cupping-set-6-loose": {
    name: "Vacuum Cupping Set of 6 – Loose",
    caption: "Cupping set",
  },
};

/** A renamed or replaced product is labelled with its current name. */
export function heroTileCaption(product: Pick<Product, "slug" | "name">): string {
  const short = heroShortCaptions[product.slug];
  return short?.name === product.name ? short.caption : product.name;
}

export const productCount = products.length;
