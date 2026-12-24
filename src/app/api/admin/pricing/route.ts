import { products } from "@/data/products";
import { hasSession } from "@/lib/admin-auth";
import {
  PRICING_FILE_PATH,
  PricingFileError,
  buildCommitMessage,
  buildDraft,
  buildPricingFile,
  parsePricingFile,
  serializePricingFile,
  type PricingDraft,
} from "@/lib/admin-pricing";
import {
  GitHubError,
  commitPricingFile,
  fetchPricingFile,
  type RepoConnection,
} from "@/lib/github-contents";

const productSlugs = products.map((product) => product.slug);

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

const NOT_CONFIGURED = "Price saving is not set up yet. Add GITHUB_TOKEN in the hosting settings.";

export async function GET() {
  if (!(await hasSession())) return fail("Please sign in.", 401);
  const conn = connection();
  if (!conn) return fail(NOT_CONFIGURED, 503);
  try {
    const file = await fetchPricingFile(conn, PRICING_FILE_PATH);
    return Response.json({ sha: file.sha, data: parsePricingFile(file.text) });
  } catch (error) {
    return failFrom(error);
  }
}

export async function PUT(request: Request) {
  if (!(await hasSession())) return fail("Please sign in.", 401);
  const conn = connection();
  if (!conn) return fail(NOT_CONFIGURED, 503);

  const body = (await request.json().catch(() => null)) as {
    sha?: unknown;
    samplePricing?: unknown;
    draft?: unknown;
  } | null;
  if (
    typeof body?.sha !== "string" ||
    typeof body.samplePricing !== "boolean" ||
    typeof body.draft !== "object" ||
    body.draft === null
  ) {
    return fail("The price list sent was incomplete.", 400);
  }

  try {
    const file = await fetchPricingFile(conn, PRICING_FILE_PATH);
    const before = parsePricingFile(file.text);
    const rows = body.draft as PricingDraft;
    const draft = buildDraft({ samplePricing: false, prices: {} }, productSlugs);
    for (const slug of productSlugs) {
      draft[slug] = { mrp: String(rows[slug]?.mrp ?? ""), price: String(rows[slug]?.price ?? "") };
    }
    const next = buildPricingFile(productSlugs, draft, body.samplePricing);
    const message = buildCommitMessage(before, next, productSlugs);
    const result = await commitPricingFile(conn, {
      path: PRICING_FILE_PATH,
      text: serializePricingFile(next, productSlugs),
      sha: body.sha,
      message,
    });
    return Response.json({ sha: result.contentSha, data: next });
  } catch (error) {
    return failFrom(error);
  }
}
