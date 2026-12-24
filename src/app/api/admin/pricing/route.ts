import { categories } from "@/data/categories";
import type { Product } from "@/data/products";
import { hasSession } from "@/lib/admin-auth";
import {
  NEW_PREFIX,
  PRODUCTS_FILE_PATH,
  buildCatalogue,
  emptyDraft,
  validateDraft,
  type ProductDraft,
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
  type RepoConnection,
} from "@/lib/github-contents";

const categorySlugs = categories.map((category) => category.slug);
const MAX_PRODUCTS = 1000;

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

export async function GET() {
  if (!(await hasSession())) return fail("Please sign in.", 401);
  const conn = connection();
  if (!conn) return fail(NOT_CONFIGURED, 503);
  try {
    const sha = await fetchHeadSha(conn);
    const at = { ...conn, branch: sha };
    const [productsFile, pricingFile] = await Promise.all([
      fetchPricingFile(at, PRODUCTS_FILE_PATH),
      fetchPricingFile(at, PRICING_FILE_PATH),
    ]);
    const { samplePricing, prices } = parsePricingFile(pricingFile.text);
    const products = JSON.parse(productsFile.text) as Product[];
    return Response.json({ sha, samplePricing, products, prices });
  } catch (error) {
    return failFrom(error);
  }
}

/** Keep only the expected fields, as text. */
function readDraft(value: unknown): ProductDraft {
  const row = (typeof value === "object" && value !== null ? value : {}) as Record<string, unknown>;
  const draft = emptyDraft("", "");
  for (const key of Object.keys(draft) as Array<keyof ProductDraft>) {
    if (key === "featured") draft.featured = row.featured === true;
    else draft[key] = typeof row[key] === "string" ? (row[key] as string) : "";
  }
  return draft;
}

export async function PUT(request: Request) {
  if (!(await hasSession())) return fail("Please sign in.", 401);
  const conn = connection();
  if (!conn) return fail(NOT_CONFIGURED, 503);

  const body = (await request.json().catch(() => null)) as {
    sha?: unknown;
    samplePricing?: unknown;
    products?: unknown;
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

  const drafts = body.products.map(readDraft);
  const slugs = new Set<string>();
  for (const draft of drafts) {
    const validSlug = draft.slug.startsWith(NEW_PREFIX) || /^[a-z0-9-]+$/.test(draft.slug);
    if (!validSlug || slugs.has(draft.slug)) return fail("The product list is inconsistent.", 400);
    slugs.add(draft.slug);
    const problem = Object.values(validateDraft(draft, categorySlugs, body.samplePricing))[0];
    if (problem) return fail(`${draft.name || "New product"}: ${problem}`, 400);
  }

  try {
    const { products, prices } = buildCatalogue(drafts);
    const sha = await commitFiles(conn, {
      parentSha: body.sha,
      message: `LRK admin: catalogue updated (${products.length} products)`,
      files: {
        [PRODUCTS_FILE_PATH]: `${JSON.stringify(products, null, 2)}\n`,
        [PRICING_FILE_PATH]: serializePricingFile(
          { samplePricing: body.samplePricing, prices },
          products.map((product) => product.slug),
        ),
      },
    });
    return Response.json({ sha, samplePricing: body.samplePricing, products, prices });
  } catch (error) {
    return failFrom(error);
  }
}
