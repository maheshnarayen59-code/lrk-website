import type { ProductPrice } from "@/lib/pricing";
import { isValidPrice } from "@/lib/pricing";

/** Repository path of the JSON file edited by the /admin price editor. */
export const PRICING_FILE_PATH = "content/pricing.json";

/** Largest per-product amount accepted by the editor (₹99,99,999). */
export const MAX_PRICE_RUPEES = 9_999_999;

/** Largest number of digits an amount input accepts. */
export const MAX_PRICE_DIGITS = 7;

export type PricingFileData = {
  samplePricing: boolean;
  prices: Record<string, ProductPrice>;
};

/** Raw text values of the MRP and giving-price inputs for one product. */
export type PriceDraft = { mrp: string; price: string };

export type PricingDraft = Record<string, PriceDraft>;

export type RowErrors = { mrp?: string; price?: string };

export type DraftValidation = {
  /** Parsed numbers for every valid row (rows with errors are omitted). */
  prices: Record<string, ProductPrice>;
  rowErrors: Record<string, RowErrors>;
  /** Number of rows with at least one error. */
  errorCount: number;
  isValid: boolean;
};

/** Thrown when content/pricing.json (or a draft built from it) is malformed. */
export class PricingFileError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "PricingFileError";
  }
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

/** Parse and structurally validate the text of content/pricing.json. */
export function parsePricingFile(text: string): PricingFileData {
  let raw: unknown;
  try {
    raw = JSON.parse(text);
  } catch {
    throw new PricingFileError(
      "content/pricing.json is not valid JSON. Fix the file on GitHub and reload.",
    );
  }
  if (!isRecord(raw)) {
    throw new PricingFileError("content/pricing.json must contain a JSON object.");
  }
  if (typeof raw.samplePricing !== "boolean") {
    throw new PricingFileError(
      'content/pricing.json needs a true/false "samplePricing" value.',
    );
  }
  if (!isRecord(raw.prices)) {
    throw new PricingFileError(
      'content/pricing.json needs a "prices" object keyed by product slug.',
    );
  }

  const prices: Record<string, ProductPrice> = {};
  for (const [slug, value] of Object.entries(raw.prices)) {
    if (
      !isRecord(value) ||
      typeof value.mrp !== "number" ||
      typeof value.price !== "number"
    ) {
      throw new PricingFileError(
        `The price entry for "${slug}" must contain numeric "mrp" and "price" values.`,
      );
    }
    prices[slug] = { mrp: value.mrp, price: value.price };
  }

  return { samplePricing: raw.samplePricing, prices };
}

/**
 * Render content/pricing.json in the readable one-line-per-product layout.
 * Entries are written in catalogue order; every product must have a price.
 */
export function serializePricingFile(
  data: PricingFileData,
  productSlugs: readonly string[],
): string {
  const lines = ["{", `  "samplePricing": ${data.samplePricing},`, '  "prices": {'];
  productSlugs.forEach((slug, index) => {
    const entry = data.prices[slug];
    if (!entry) throw new PricingFileError(`Missing price for "${slug}".`);
    const comma = index < productSlugs.length - 1 ? "," : "";
    lines.push(
      `    ${JSON.stringify(slug)}: { "mrp": ${entry.mrp}, "price": ${entry.price} }${comma}`,
    );
  });
  lines.push("  }", "}", "");
  return lines.join("\n");
}

/** Price-file keys that do not match any product in the catalogue. */
export function findUnknownSlugs(
  data: PricingFileData,
  productSlugs: readonly string[],
): string[] {
  const known = new Set(productSlugs);
  return Object.keys(data.prices)
    .filter((slug) => !known.has(slug))
    .sort();
}

/** Build editable input values from a price file. Missing products start blank. */
export function buildDraft(
  data: PricingFileData,
  productSlugs: readonly string[],
): PricingDraft {
  const draft: PricingDraft = {};
  for (const slug of productSlugs) {
    const entry = data.prices[slug];
    draft[slug] = entry
      ? { mrp: String(entry.mrp), price: String(entry.price) }
      : { mrp: "", price: "" };
  }
  return draft;
}

/** Parse an amount input (whole rupees, 1 … ₹99,99,999). Returns null if invalid. */
export function parseAmountInput(value: string): number | null {
  const trimmed = value.trim();
  if (!/^\d+$/.test(trimmed)) return null;
  const amount = Number(trimmed);
  if (!Number.isSafeInteger(amount) || !isValidPrice(amount) || amount > MAX_PRICE_RUPEES) {
    return null;
  }
  return amount;
}

/**
 * Validate every product's draft row. Rows are only valid when both amounts
 * are whole rupees and the giving price does not exceed MRP. While
 * `samplePricing` is on, each sample row must also be discounted
 * (`price < mrp`) so the discount layout stays previewed on every product.
 */
export function validatePricingDraft(
  productSlugs: readonly string[],
  draft: PricingDraft,
  samplePricing: boolean,
): DraftValidation {
  const prices: Record<string, ProductPrice> = {};
  const rowErrors: Record<string, RowErrors> = {};
  let errorCount = 0;

  for (const slug of productSlugs) {
    const row = draft[slug] ?? { mrp: "", price: "" };
    const errors: RowErrors = {};
    const mrp = parseAmountInput(row.mrp);
    const price = parseAmountInput(row.price);

    if (mrp === null) {
      errors.mrp =
        row.mrp.trim() === "" ? "Enter the MRP." : "Enter whole rupees between 1 and 99,99,999.";
    }
    if (price === null) {
      errors.price =
        row.price.trim() === ""
          ? "Enter the giving price."
          : "Enter whole rupees between 1 and 99,99,999.";
    }
    if (mrp !== null && price !== null) {
      if (price > mrp) {
        errors.price = "Giving price cannot be more than MRP.";
      } else if (samplePricing && price === mrp) {
        errors.price =
          "Preview mode needs a discount — set a price below MRP, or switch preview mode off.";
      }
    }

    if (errors.mrp || errors.price) {
      rowErrors[slug] = errors;
      errorCount += 1;
    } else {
      prices[slug] = { mrp: mrp as number, price: price as number };
    }
  }

  return { prices, rowErrors, errorCount, isValid: errorCount === 0 };
}

/** Whether a draft row differs from the baseline saved in the price file. */
export function isRowChanged(
  baseline: ProductPrice | undefined,
  row: PriceDraft | undefined,
): boolean {
  if (!baseline) {
    return Boolean(row && (row.mrp.trim() !== "" || row.price.trim() !== ""));
  }
  if (!row) return true;
  return row.mrp.trim() !== String(baseline.mrp) || row.price.trim() !== String(baseline.price);
}

/** Slugs whose draft values differ from the baseline price file. */
export function getChangedSlugs(
  baseline: PricingFileData,
  draft: PricingDraft,
  productSlugs: readonly string[],
): string[] {
  return productSlugs.filter((slug) => isRowChanged(baseline.prices[slug], draft[slug]));
}

/** Validate and convert a draft into the structure written to content/pricing.json. */
export function buildPricingFile(
  productSlugs: readonly string[],
  draft: PricingDraft,
  samplePricing: boolean,
): PricingFileData {
  const validation = validatePricingDraft(productSlugs, draft, samplePricing);
  if (!validation.isValid) {
    throw new PricingFileError(
      "The price list has errors. Fix the highlighted fields before publishing.",
    );
  }
  return { samplePricing, prices: validation.prices };
}

/** Human-readable commit message summarising a price-list publish. */
export function buildCommitMessage(
  before: PricingFileData,
  after: PricingFileData,
  productSlugs: readonly string[],
): string {
  let changed = 0;
  for (const slug of productSlugs) {
    const previous = before.prices[slug];
    const next = after.prices[slug];
    if (!previous || !next || previous.mrp !== next.mrp || previous.price !== next.price) {
      changed += 1;
    }
  }

  const parts: string[] = [];
  if (changed > 0) parts.push(`${changed} price${changed === 1 ? "" : "s"} updated`);
  if (before.samplePricing !== after.samplePricing) {
    parts.push(
      after.samplePricing ? "preview mode on (sample prices)" : "preview mode off (final prices)",
    );
  }
  return `LRK admin: ${parts.length > 0 ? parts.join("; ") : "price list saved"}`;
}
