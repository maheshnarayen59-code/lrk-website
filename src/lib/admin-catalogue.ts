/** Validation and conversion shared by the /priceupdate editor and its save route. */
import type { Product } from "@/data/products";
import { PricingFileError, parseAmountInput } from "@/lib/admin-pricing";
import { UPLOAD_PREFIX, isValidImageUrl, isPendingUpload } from "@/lib/images";
import type { ProductPrice } from "@/lib/pricing";

export const PRODUCTS_FILE_PATH = "content/products.json";
export const CATEGORIES_FILE_PATH = "content/categories.json";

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

/** A picture shown in the editor that has not been saved to GitHub yet. */
export type PendingUpload = { data: string; mime: string };

export type UploadMap = Record<string, PendingUpload>;

export type ImageFieldErrors = { image?: string; imageAlt?: string };

/** Replace pending `upload:` placeholders with the real address each picture will have. */
export function resolveUploads(value: string, uploads: UploadMap): string {
  if (!value.startsWith(UPLOAD_PREFIX)) return value;
  const path = value.slice(UPLOAD_PREFIX.length);
  if (!uploads[path]) throw new PricingFileError("A picked picture is missing. Pick it again.");
  return path;
}

export function validateDraft(
  draft: ProductDraft,
  categorySlugs: readonly string[],
  samplePricing: boolean,
  uploads: UploadMap = {},
): DraftErrors {
  const errors: DraftErrors = {};

  if (!draft.name.trim()) errors.name = "Enter the product name.";
  if (!categorySlugs.includes(draft.category)) errors.category = "Choose a category.";
  if (!draft.type.trim()) errors.type = "Enter the product type, for example Mats.";
  if (!draft.description.trim()) errors.description = "Enter a description.";
  if (!draft.image.trim()) errors.image = "Upload a photo or paste the image link.";
  else {
    const image = draft.image.trim();
    if (isPendingUpload(image)) {
      try {
        resolveUploads(image, uploads);
      } catch (error) {
        errors.image = (error as Error).message;
      }
    } else if (!isValidImageUrl(image)) {
      errors.image = "Upload a photo, or use a full https:// link (or a path starting with /).";
    }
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
export function buildCatalogue(
  drafts: readonly ProductDraft[],
  uploads: UploadMap = {},
): {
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
      image: resolveUploads(draft.image.trim(), uploads),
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

// ---------------------------------------------------------------- category pictures

/** A category picture chosen in the editor. */
export type CategoryImageDraft = { slug: string; image: string; imageAlt: string };
export type CategoryOverrides = Record<string, { image?: string; imageAlt?: string }>;

/**
 * Check one category picture. Any other fields on the category are left alone.
 */
export function validateCategoryImage(
  draft: Pick<CategoryImageDraft, "image" | "imageAlt">,
  uploads: UploadMap,
): ImageFieldErrors {
  const errors: ImageFieldErrors = {};
  const image = draft.image.trim();
  if (!image) errors.image = "Upload a picture or paste its link.";
  else {
    let resolved = image;
    if (isPendingUpload(image)) {
      try {
        resolved = resolveUploads(image, uploads);
      } catch (error) {
        errors.image = (error as Error).message;
      }
    }
    if (!errors.image && !isValidImageUrl(resolved)) {
      errors.image = "Use a full https:// link or upload a picture.";
    }
  }
  if (draft.imageAlt.trim().length > 200) errors.imageAlt = "Keep this under 200 characters.";
  return errors;
}

/** Category pictures that differ from the built-in pictures, ready to store in content/categories.json. */
export function buildCategoryOverrides(
  drafts: readonly CategoryImageDraft[],
  uploads: UploadMap,
  builtIn: Record<string, { image: string; imageAlt: string }>,
): CategoryOverrides {
  const overrides: CategoryOverrides = {};
  for (const draft of drafts) {
    const slug = draft.slug;
    const base = builtIn[slug];
    if (!base) continue;
    const image = resolveUploads(draft.image.trim(), uploads);
    const imageAlt = draft.imageAlt.trim();
    if (image !== base.image) {
      overrides[slug] = imageAlt ? { image, imageAlt } : { image };
    } else if (imageAlt && imageAlt !== base.imageAlt) {
      overrides[slug] = { imageAlt };
    }
  }
  return overrides;
}

/** Read content/categories.json, ignoring entries for categories that no longer exist. */
export function parseCategoryImagesFile(text: string): CategoryOverrides {
  let raw: unknown;
  try {
    raw = JSON.parse(text);
  } catch {
    throw new PricingFileError("content/categories.json is not valid JSON. Fix the file on GitHub and reload.");
  }
  if (typeof raw !== "object" || raw === null || Array.isArray(raw)) {
    throw new PricingFileError("content/categories.json must contain a JSON object.");
  }
  const images = (raw as { categoryImages?: unknown }).categoryImages;
  if (typeof images !== "object" || images === null || Array.isArray(images)) {
    throw new PricingFileError('content/categories.json needs a "categoryImages" object.');
  }
  const overrides: CategoryOverrides = {};
  for (const [slug, value] of Object.entries(images as Record<string, unknown>)) {
    if (typeof value !== "object" || value === null || Array.isArray(value)) continue;
    const { image, imageAlt } = value as { image?: unknown; imageAlt?: unknown };
    const entry: { image?: string; imageAlt?: string } = {};
    if (typeof image === "string" && image.trim()) entry.image = image.trim();
    if (typeof imageAlt === "string" && imageAlt.trim()) entry.imageAlt = imageAlt.trim();
    if (entry.image || entry.imageAlt) overrides[slug] = entry;
  }
  return overrides;
}

/** Render content/categories.json in a readable layout. */
export function serializeCategoryImagesFile(overrides: CategoryOverrides): string {
  return `${JSON.stringify({ categoryImages: overrides }, null, 2)}\n`;
}
