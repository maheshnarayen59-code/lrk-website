import { builtInCategories, categories, categoryBySlug } from "@/data/categories";
import { hasSession } from "@/lib/admin-auth";
import {
  NEW_PREFIX,
  buildCatalogue,
  buildCategoryOverrides,
  emptyDraft,
  validateCategoryImage,
  validateDraft,
  type CategoryImageDraft,
  type PendingUpload,
  type ProductDraft,
  type UploadMap,
} from "@/lib/admin-catalogue";
import { PricingFileError } from "@/lib/admin-pricing";
import type { CatalogueData } from "@/lib/catalogue-data";
import {
  IMAGE_TYPES,
  MAX_UPLOAD_BYTES,
  UPLOAD_PREFIX,
  isPendingUpload,
  isUploadPath,
} from "@/lib/images";
import { isMediaConfigured, putMedia } from "@/lib/media";
import { ConflictError, isStorageConfigured, readCatalogue, writeCatalogue } from "@/lib/store";

const categorySlugs = categories.map((category) => category.slug);
const builtInPictures = Object.fromEntries(
  builtInCategories.map((category) => [
    category.slug,
    { image: category.image, imageAlt: category.imageAlt ?? "" },
  ]),
);
const MAX_PRODUCTS = 1000;
const BASE64_PATTERN = /^(?:[A-Za-z0-9+/]{4})*(?:[A-Za-z0-9+/]{2}==|[A-Za-z0-9+/]{3}=)?$/;

function fail(error: string, status: number) {
  return Response.json({ error }, { status });
}

function failFrom(error: unknown) {
  if (error instanceof ConflictError) return fail(error.message, 409);
  if (error instanceof PricingFileError) return fail(error.message, 400);
  console.error(error);
  return fail("Something went wrong. Please try again.", 500);
}

const NOT_CONFIGURED =
  "Saving is not set up yet. Connect the database and picture storage in the hosting settings.";

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

/** What the editor receives. `sha` identifies the version it is editing. */
function respond(version: number, data: CatalogueData) {
  return Response.json({ sha: String(version), ...data });
}

export async function GET() {
  if (!(await hasSession())) return fail("Please sign in.", 401);
  if (!isStorageConfigured()) return fail(NOT_CONFIGURED, 503);
  try {
    const { version, data } = await readCatalogue();
    return respond(version, data);
  } catch (error) {
    return failFrom(error);
  }
}

/** Keep only the expected fields, as text. */
function readDraft(value: unknown): ProductDraft {
  const row = isRecord(value) ? value : {};
  const draft = emptyDraft("", "");
  for (const key of Object.keys(draft) as Array<keyof ProductDraft>) {
    if (key === "featured") draft.featured = row.featured === true;
    else draft[key] = typeof row[key] === "string" ? (row[key] as string) : "";
  }
  return draft;
}

function readCategoryDraft(value: unknown): CategoryImageDraft {
  const row = isRecord(value) ? value : {};
  return {
    slug: typeof row.slug === "string" ? row.slug : "",
    image: typeof row.image === "string" ? row.image : "",
    imageAlt: typeof row.imageAlt === "string" ? row.imageAlt : "",
  };
}

/** Check every picture uploaded with this publish before it is stored. */
function readUploads(value: unknown): UploadMap {
  if (value === undefined) return {};
  if (!isRecord(value)) {
    throw new PricingFileError("The uploaded pictures were unreadable. Pick them again.");
  }
  const uploads: UploadMap = {};
  for (const [path, raw] of Object.entries(value)) {
    if (!isUploadPath(path)) {
      throw new PricingFileError("An uploaded picture had an unexpected file name.");
    }
    if (!isRecord(raw) || typeof raw.data !== "string" || typeof raw.mime !== "string") {
      throw new PricingFileError("An uploaded picture was incomplete. Pick it again.");
    }
    const extension = IMAGE_TYPES[raw.mime];
    if (!extension) {
      throw new PricingFileError("Pictures must be JPG, PNG, WebP, GIF or AVIF files.");
    }
    if (!path.endsWith(`.${extension}`)) {
      throw new PricingFileError("An uploaded picture had the wrong file type.");
    }
    const data = raw.data;
    if (!BASE64_PATTERN.test(data)) {
      throw new PricingFileError("An uploaded picture was damaged. Pick it again.");
    }
    const padding = data.endsWith("==") ? 2 : data.endsWith("=") ? 1 : 0;
    const bytes = (data.length * 3) / 4 - padding;
    if (bytes <= 0) throw new PricingFileError("An uploaded picture was empty. Pick it again.");
    if (bytes > MAX_UPLOAD_BYTES) {
      throw new PricingFileError(
        `Each picture must be under ${MAX_UPLOAD_BYTES / 1_000_000} MB. Pick a smaller photo.`,
      );
    }
    const upload: PendingUpload = { data, mime: raw.mime };
    uploads[path] = upload;
  }
  return uploads;
}

export async function PUT(request: Request) {
  if (!(await hasSession())) return fail("Please sign in.", 401);
  if (!isStorageConfigured() || !isMediaConfigured()) return fail(NOT_CONFIGURED, 503);

  const body = (await request.json().catch(() => null)) as {
    sha?: unknown;
    samplePricing?: unknown;
    products?: unknown;
    categories?: unknown;
    uploads?: unknown;
  } | null;
  const version = typeof body?.sha === "string" ? Number(body.sha) : NaN;
  if (
    !Number.isSafeInteger(version) ||
    typeof body?.samplePricing !== "boolean" ||
    !Array.isArray(body.products) ||
    body.products.length === 0 ||
    body.products.length > MAX_PRODUCTS
  ) {
    return fail("The product list sent was incomplete.", 400);
  }
  if (!Array.isArray(body.categories) || body.categories.length !== categorySlugs.length) {
    return fail("The category picture list sent was incomplete.", 400);
  }

  try {
    const uploads = readUploads(body.uploads);

    const drafts = body.products.map(readDraft);
    const slugs = new Set<string>();
    for (const draft of drafts) {
      const validSlug = draft.slug.startsWith(NEW_PREFIX) || /^[a-z0-9-]+$/.test(draft.slug);
      if (!validSlug || slugs.has(draft.slug)) return fail("The product list is inconsistent.", 400);
      slugs.add(draft.slug);
      const problem = Object.values(
        validateDraft(draft, categorySlugs, body.samplePricing, uploads),
      )[0];
      if (problem) return fail(`${draft.name || "New product"}: ${problem}`, 400);
    }

    const categoryDrafts: CategoryImageDraft[] = [];
    const seenCategories = new Set<string>();
    for (const raw of body.categories) {
      const draft = readCategoryDraft(raw);
      if (!categoryBySlug[draft.slug] || seenCategories.has(draft.slug)) {
        return fail("The category picture list is inconsistent.", 400);
      }
      seenCategories.add(draft.slug);
      const problem = Object.values(validateCategoryImage(draft, uploads))[0];
      if (problem) return fail(`${categoryBySlug[draft.slug].name}: ${problem}`, 400);
      categoryDrafts.push(draft);
    }

    const { products, prices } = buildCatalogue(drafts, uploads);
    const data: CatalogueData = {
      products,
      prices,
      samplePricing: body.samplePricing,
      categoryImages: buildCategoryOverrides(categoryDrafts, uploads, builtInPictures),
    };

    // Only pictures picked in this publish are stored; old pictures stay where they are.
    const newPictures = new Set<string>();
    for (const { image } of [...drafts, ...categoryDrafts]) {
      const value = image.trim();
      if (isPendingUpload(value)) newPictures.add(value.slice(UPLOAD_PREFIX.length));
    }

    // Refuse a stale editor before storing anything.
    if ((await readCatalogue()).version !== version) throw new ConflictError();
    // Pictures go first, so the website never points at one that is missing.
    await Promise.all(
      [...newPictures].map((path) =>
        putMedia(
          path.slice("/media/".length),
          new Uint8Array(Buffer.from(uploads[path].data, "base64")),
          uploads[path].mime,
        ),
      ),
    );

    return respond(await writeCatalogue(version, data), data);
  } catch (error) {
    return failFrom(error);
  }
}
