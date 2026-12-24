import { builtInCategories, categories, categoryBySlug } from "@/data/categories";
import type { Product } from "@/data/products";
import { hasSession } from "@/lib/admin-auth";
import {
  CATEGORIES_FILE_PATH,
  NEW_PREFIX,
  PRODUCTS_FILE_PATH,
  buildCatalogue,
  buildCategoryOverrides,
  emptyDraft,
  parseCategoryImagesFile,
  serializeCategoryImagesFile,
  validateCategoryImage,
  validateDraft,
  type CategoryImageDraft,
  type CategoryOverrides,
  type PendingUpload,
  type ProductDraft,
  type UploadMap,
} from "@/lib/admin-catalogue";
import {
  PRICING_FILE_PATH,
  PricingFileError,
  parsePricingFile,
  serializePricingFile,
} from "@/lib/admin-pricing";
import {
  GitHubError,
  commitFiles,
  fetchHeadSha,
  fetchPricingFile,
  fileExists,
  type RepoConnection,
} from "@/lib/github-contents";
import {
  IMAGE_TYPES,
  MAX_UPLOAD_BYTES,
  UPLOAD_PREFIX,
  isPendingUpload,
  isUploadPath,
} from "@/lib/images";

const categorySlugs = categories.map((category) => category.slug);
const builtInPictures = Object.fromEntries(
  builtInCategories.map((category) => [
    category.slug,
    { image: category.image, imageAlt: category.imageAlt ?? "" },
  ]),
);
const MAX_PRODUCTS = 1000;
const BASE64_PATTERN = /^(?:[A-Za-z0-9+/]{4})*(?:[A-Za-z0-9+/]{2}==|[A-Za-z0-9+/]{3}=)?$/;

function connection(): RepoConnection | null {
  const token = process.env.GITHUB_TOKEN;
  if (!token) return null;
  const [owner, repo] = (process.env.GITHUB_REPO || "maheshnarayen59-code/lrk-website").split("/");
  return { owner, repo, branch: process.env.GITHUB_BRANCH || "main", token };
}

function fail(error: string, status: number) {
  return Response.json({ error }, { status });
}

function failFrom(error: unknown) {
  if (error instanceof GitHubError) return fail(error.message, error.kind === "conflict" ? 409 : 502);
  if (error instanceof PricingFileError) return fail(error.message, 400);
  return fail("Something went wrong. Please try again.", 500);
}

const NOT_CONFIGURED = "Saving is not set up yet. Add GITHUB_TOKEN in the hosting settings.";

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

export async function GET() {
  if (!(await hasSession())) return fail("Please sign in.", 401);
  const conn = connection();
  if (!conn) return fail(NOT_CONFIGURED, 503);
  try {
    const sha = await fetchHeadSha(conn);
    const at = { ...conn, branch: sha };
    const [productsFile, pricingFile, categoriesFile] = await Promise.all([
      fetchPricingFile(at, PRODUCTS_FILE_PATH),
      fetchPricingFile(at, PRICING_FILE_PATH),
      // Older repositories may not have the category picture file yet.
      fetchPricingFile(at, CATEGORIES_FILE_PATH).catch((error: unknown) => {
        if (error instanceof GitHubError && error.kind === "not_found") return null;
        throw error;
      }),
    ]);
    const { samplePricing, prices } = parsePricingFile(pricingFile.text);
    const products = JSON.parse(productsFile.text) as Product[];
    const categoryImages = categoriesFile ? parseCategoryImagesFile(categoriesFile.text) : {};
    return Response.json({ sha, samplePricing, products, prices, categoryImages });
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

/** Check every picture uploaded with this publish before it reaches GitHub. */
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
  const conn = connection();
  if (!conn) return fail(NOT_CONFIGURED, 503);

  const body = (await request.json().catch(() => null)) as {
    sha?: unknown;
    samplePricing?: unknown;
    products?: unknown;
    categories?: unknown;
    uploads?: unknown;
  } | null;
  if (
    typeof body?.sha !== "string" ||
    typeof body.samplePricing !== "boolean" ||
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
    const categoryImages: CategoryOverrides = buildCategoryOverrides(
      categoryDrafts,
      uploads,
      builtInPictures,
    );

    // Only pictures picked in this publish are written; old pictures stay where they are.
    const uploadPaths = new Set<string>();
    const collect = (value: string) => {
      if (isPendingUpload(value)) uploadPaths.add(value.slice(UPLOAD_PREFIX.length));
    };
    drafts.forEach((draft) => collect(draft.image.trim()));
    categoryDrafts.forEach((draft) => collect(draft.image.trim()));

    const newPictures = [...uploadPaths].filter((path) => uploads[path]);
    if (newPictures.length > 0) {
      const at = { ...conn, branch: body.sha };
      const alreadyThere = await Promise.all(
        newPictures.map((path) => fileExists(at, `public${path}`)),
      );
      if (alreadyThere.some(Boolean)) {
        throw new PricingFileError("That picture already exists on the website. Pick the photo again.");
      }
    }

    const files: Record<string, string | { base64: string }> = {
      [PRODUCTS_FILE_PATH]: `${JSON.stringify(products, null, 2)}\n`,
      [PRICING_FILE_PATH]: serializePricingFile(
        { samplePricing: body.samplePricing, prices },
        products.map((product) => product.slug),
      ),
      [CATEGORIES_FILE_PATH]: serializeCategoryImagesFile(categoryImages),
    };
    for (const path of newPictures) {
      files[`public${path}`] = { base64: uploads[path].data };
    }

    const pictureNote =
      newPictures.length > 0
        ? `, ${newPictures.length} new picture${newPictures.length === 1 ? "" : "s"}`
        : "";
    const sha = await commitFiles(conn, {
      parentSha: body.sha,
      message: `LRK admin: catalogue updated (${products.length} products${pictureNote})`,
      files,
    });
    return Response.json({
      sha,
      samplePricing: body.samplePricing,
      products,
      prices,
      categoryImages,
    });
  } catch (error) {
    return failFrom(error);
  }
}
