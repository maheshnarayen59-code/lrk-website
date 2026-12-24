/** Validation and conversion shared by the /priceupdate editor and its save route. */
import type { Product } from "@/data/products";
import { parseAmountInput } from "@/lib/admin-pricing";
import type { ProductPrice } from "@/lib/pricing";

export const PRODUCTS_FILE_PATH = "content/products.json";

/** Prefix of the temporary slug given to a product that has not been published yet. */
export const NEW_PREFIX = "new:";

/** Text values of one product's form fields. */
export type ProductDraft = {
  slug: string;
  name: string;
  code: string;
  category: string;
  type: string;
  image: string;
  imageAlt: string;
  description: string;
  /** One detail per line. */
  details: string;
  /** Comma separated. */
  keywords: string;
  featured: boolean;
  mrp: string;
  price: string;
};

export type DraftField = Exclude<keyof ProductDraft, "slug" | "featured">;
export type DraftErrors = Partial<Record<DraftField, string>>;

const LIMITS: Partial<Record<DraftField, number>> = {
  name: 120,
  code: 30,
  type: 60,
  image: 600,
  imageAlt: 200,
  description: 600,
  details: 1000,
  keywords: 400,
};

export function emptyDraft(slug: string, category: string): ProductDraft {
  return {
    slug,
    name: "",
    code: "",
    category,
    type: "",
    image: "",
    imageAlt: "",
    description: "",
    details: "",
    keywords: "",
    featured: false,
    mrp: "",
    price: "",
  };
}

export function toDraft(product: Product, price: ProductPrice | undefined): ProductDraft {
  return {
    slug: product.slug,
    name: product.name,
    code: product.code ?? "",
    category: product.category,
    type: product.type,
    image: product.image,
    imageAlt: product.imageAlt,
    description: product.description,
    details: (product.details ?? []).join("\n"),
    keywords: (product.keywords ?? []).join(", "),
    featured: product.featured === true,
    mrp: price ? String(price.mrp) : "",
    price: price ? String(price.price) : "",
  };
}

/** An https address, or a path to a picture already on the website. */
export function isValidImageUrl(value: string): boolean {
  const url = value.trim();
  return /^https:\/\/[^\s/]+\.[^\s]+$/.test(url) || /^\/(?!\/)[^\s]+$/.test(url);
}

export function validateDraft(
  draft: ProductDraft,
  categorySlugs: readonly string[],
  samplePricing: boolean,
): DraftErrors {
  const errors: DraftErrors = {};

  if (!draft.name.trim()) errors.name = "Enter the product name.";
  if (!categorySlugs.includes(draft.category)) errors.category = "Choose a category.";
  if (!draft.type.trim()) errors.type = "Enter the product type, for example Mats.";
  if (!draft.description.trim()) errors.description = "Enter a description.";
  if (!draft.image.trim()) errors.image = "Enter the image URL.";
  else if (!isValidImageUrl(draft.image)) {
    errors.image = "Use a full https:// address (or a path starting with /).";
  }

  for (const [field, limit] of Object.entries(LIMITS) as Array<[DraftField, number]>) {
    if (draft[field].trim().length > limit) errors[field] = `Keep this under ${limit} characters.`;
  }

  const mrp = parseAmountInput(draft.mrp);
  const price = parseAmountInput(draft.price);
  if (mrp === null) errors.mrp = "Enter the MRP in whole rupees.";
  if (price === null) errors.price = "Enter the giving price in whole rupees.";
  if (mrp !== null && price !== null) {
    if (price > mrp) errors.price = "Giving price cannot be more than MRP.";
    else if (samplePricing && price === mrp) {
      errors.price = "Preview mode needs a price below MRP, or switch preview mode off.";
    }
  }
  return errors;
}

function slugify(name: string): string {
  const slug = name
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 80);
  return slug || "product";
}

function splitList(value: string, separator: string): string[] {
  return value
    .split(separator)
    .map((item) => item.trim())
    .filter(Boolean);
}

/** Convert validated drafts into the two stored files, assigning web addresses to new products. */
export function buildCatalogue(drafts: readonly ProductDraft[]): {
  products: Product[];
  prices: Record<string, ProductPrice>;
} {
  const used = new Set(drafts.map((d) => d.slug).filter((slug) => !slug.startsWith(NEW_PREFIX)));
  const prices: Record<string, ProductPrice> = {};

  const products = drafts.map((draft) => {
    let slug = draft.slug;
    if (slug.startsWith(NEW_PREFIX)) {
      const base = slugify(draft.name);
      slug = base;
      for (let n = 2; used.has(slug); n += 1) slug = `${base}-${n}`;
      used.add(slug);
    }
    prices[slug] = { mrp: Number(draft.mrp), price: Number(draft.price) };

    const code = draft.code.trim();
    const details = splitList(draft.details, "\n");
    const keywords = splitList(draft.keywords, ",");
    const product: Product = {
      slug,
      name: draft.name.trim(),
      ...(code && { code }),
      category: draft.category,
      type: draft.type.trim(),
      image: draft.image.trim(),
      imageAlt: draft.imageAlt.trim() || draft.name.trim(),
      description: draft.description.trim(),
      ...(details.length > 0 && { details }),
      ...(draft.featured && { featured: true }),
      ...(keywords.length > 0 && { keywords }),
    };
    return product;
  });

  return { products, prices };
}
