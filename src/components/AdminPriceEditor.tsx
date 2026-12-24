"use client";

import { useEffect, useMemo, useState, useSyncExternalStore } from "react";
import {
  AlertCircle,
  ArrowUpRight,
  CheckCircle2,
  Loader2,
  PencilLine,
  RotateCcw,
  Search,
  Send,
  ShieldCheck,
  X,
} from "lucide-react";
import { PageHero } from "@/components/PageHero";
import { categoryBySlug } from "@/data/categories";
import { products } from "@/data/products";
import {
  MAX_PRICE_DIGITS,
  PRICING_FILE_PATH,
  PricingFileError,
  buildCommitMessage,
  buildDraft,
  buildPricingFile,
  findUnknownSlugs,
  getChangedSlugs,
  parseAmountInput,
  parsePricingFile,
  serializePricingFile,
  validatePricingDraft,
  type PriceDraft,
  type PricingDraft,
  type PricingFileData,
} from "@/lib/admin-pricing";
import {
  GitHubError,
  commitPricingFile,
  fetchPricingFile,
  isValidBranchName,
  parseRepoInput,
  type RepoConnection,
} from "@/lib/github-contents";
import { formatINR, getPriceBreakdown } from "@/lib/pricing";
import { cn } from "@/lib/utils";

const STORAGE_KEYS = {
  repo: "lrk-admin-repo",
  branch: "lrk-admin-branch",
  token: "lrk-admin-token",
} as const;

/** Product labels for the editor rows (names/codes are read from the catalogue). */
const catalogRows = products.map((product) => ({
  slug: product.slug,
  name: product.name,
  code: product.code ?? null,
  type: product.type,
  categorySlug: product.category,
  categoryName: categoryBySlug[product.category]?.name ?? product.category,
}));
const productSlugs = catalogRows.map((row) => row.slug);

const catalogCategories: Array<{ slug: string; name: string }> = [];
for (const row of catalogRows) {
  if (!catalogCategories.some((category) => category.slug === row.categorySlug)) {
    catalogCategories.push({ slug: row.categorySlug, name: row.categoryName });
  }
}

type EditorSession = {
  conn: RepoConnection;
  sha: string;
  htmlUrl: string | null;
  baseline: PricingFileData;
  draft: PricingDraft;
  samplePricing: boolean;
};

type Busy = "connect" | "reload" | "publish" | null;

type PublishNotice = {
  commitSha: string;
  commitUrl: string | null;
  message: string;
};

function readStorage(kind: "local" | "session", key: string): string | null {
  if (typeof window === "undefined") return null;
  try {
    return (kind === "local" ? window.localStorage : window.sessionStorage).getItem(key);
  } catch {
    return null;
  }
}

function writeStorage(kind: "local" | "session", key: string, value: string | null) {
  if (typeof window === "undefined") return;
  try {
    const storage = kind === "local" ? window.localStorage : window.sessionStorage;
    if (value === null) storage.removeItem(key);
    else storage.setItem(key, value);
  } catch {
    // Storage can be blocked in private browsing modes; the editor still works.
  }
}

function describeError(error: unknown): string {
  if (error instanceof GitHubError || error instanceof PricingFileError) return error.message;
  return "Something went wrong. Please try again.";
}

function shortSha(sha: string): string {
  return sha.slice(0, 7);
}

function DiscountPreview({ mrp, price }: { mrp: string; price: string }) {
  const mrpAmount = parseAmountInput(mrp);
  const priceAmount = parseAmountInput(price);
  if (mrpAmount === null || priceAmount === null) {
    return <span className="text-[0.8rem] text-ink-400">Enter both amounts</span>;
  }
  const breakdown = getPriceBreakdown({ mrp: mrpAmount, price: priceAmount });
  if (!breakdown) {
    return <span className="text-[0.8rem] font-medium text-danger">Price is above MRP</span>;
  }
  if (!breakdown.hasDiscount) {
    return (
      <div>
        <span className="inline-flex rounded-full border border-line bg-ivory-100 px-2.5 py-1 font-display text-[0.64rem] font-extrabold uppercase tracking-[0.1em] text-ink-600">
          No discount
        </span>
        <p className="mt-1 text-[0.76rem] leading-relaxed text-ink-500">Giving price equals MRP</p>
      </div>
    );
  }
  return (
    <div>
      <span className="inline-flex rounded-full bg-forest-900 px-2.5 py-1 font-display text-[0.64rem] font-extrabold uppercase tracking-[0.08em] text-gold-300">
        {breakdown.discountPercent}% off
      </span>
      <p className="mt-1 text-[0.78rem] font-bold text-emerald-800">
        Save {breakdown.discountAmountLabel}
      </p>
      <p className="mt-0.5 text-[0.74rem] tabular-nums text-ink-500">
        MRP {breakdown.mrpLabel} · Now {breakdown.priceLabel}
      </p>
    </div>
  );
}

const subscribeNever = () => () => {};

/** False during server rendering and hydration, true afterwards. */
function useHydrated(): boolean {
  return useSyncExternalStore(
    subscribeNever,
    () => true,
    () => false,
  );
}

/** Read a saved value from browser storage after hydration (hydration-safe). */
function useStoredText(kind: "local" | "session", key: string): string {
  return useSyncExternalStore(
    subscribeNever,
    () => readStorage(kind, key) ?? "",
    () => "",
  );
}

/**
 * Restores saved connection details after hydration. Repo/branch persist in
 * this browser; the token is kept for the browser session only. The inner
 * screen is remounted once after hydration so its inputs start from the saved
 * values without setting state inside an effect.
 */
export function AdminPriceEditor() {
  const hydrated = useHydrated();
  const savedRepo = useStoredText("local", STORAGE_KEYS.repo);
  const savedBranch = useStoredText("local", STORAGE_KEYS.branch);
  const savedToken = useStoredText("session", STORAGE_KEYS.token);
  return (
    <AdminPriceEditorScreen
      key={hydrated ? "restored" : "initial"}
      initialRepo={savedRepo}
      initialBranch={savedBranch || "main"}
      initialToken={savedToken}
    />
  );
}

type AdminPriceEditorScreenProps = {
  initialRepo: string;
  initialBranch: string;
  initialToken: string;
};

function AdminPriceEditorScreen({
  initialRepo,
  initialBranch,
  initialToken,
}: AdminPriceEditorScreenProps) {
  // Connection form
  const [repoInput, setRepoInput] = useState(initialRepo);
  const [branchInput, setBranchInput] = useState(initialBranch);
  const [tokenInput, setTokenInput] = useState(initialToken);
  const [showToken, setShowToken] = useState(false);

  // Loaded editor session
  const [session, setSession] = useState<EditorSession | null>(null);
  const [busy, setBusy] = useState<Busy>(null);
  const [connectError, setConnectError] = useState<string | null>(null);
  const [actionError, setActionError] = useState<string | null>(null);
  const [notice, setNotice] = useState<PublishNotice | null>(null);

  // Table filters
  const [query, setQuery] = useState("");
  const [categoryFilter, setCategoryFilter] = useState("all");
  const [changedOnly, setChangedOnly] = useState(false);

  const validation = useMemo(
    () =>
      session ? validatePricingDraft(productSlugs, session.draft, session.samplePricing) : null,
    [session],
  );
  const unknownSlugs = useMemo(
    () => (session ? findUnknownSlugs(session.baseline, productSlugs) : []),
    [session],
  );
  const changedSlugs = useMemo(
    () => (session ? getChangedSlugs(session.baseline, session.draft, productSlugs) : []),
    [session],
  );
  const changedSet = useMemo(() => new Set(changedSlugs), [changedSlugs]);
  const sampleChanged = session ? session.samplePricing !== session.baseline.samplePricing : false;
  const dirty = changedSlugs.length > 0 || sampleChanged;
  const canPublish = Boolean(
    session) && dirty && validation?.isValid === true && unknownSlugs.length === 0 && busy === null;

  const filteredRows = useMemo(() => {
    const needle = query.trim().toLowerCase();
    return catalogRows.filter((row) => {
      if (categoryFilter !== "all" && row.categorySlug !== categoryFilter) return false;
      if (changedOnly && !changedSet.has(row.slug)) return false;
      if (!needle) return true;
      return `${row.name} ${row.code ?? ""} ${row.type} ${row.categoryName}`
        .toLowerCase()
        .includes(needle);
    });
  }, [query, categoryFilter, changedOnly, changedSet]);

  // Warn before closing/reloading the tab while edits are unpublished.
  useEffect(() => {
    if (!dirty) return;
    const handleBeforeUnload = (event: BeforeUnloadEvent) => {
      event.preventDefault();
      event.returnValue = "";
    };
    window.addEventListener("beforeunload", handleBeforeUnload);
    return () => window.removeEventListener("beforeunload", handleBeforeUnload);
  }, [dirty]);

  async function handleConnect(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setConnectError(null);

    const repo = parseRepoInput(repoInput);
    if (!repo) {
      setConnectError("Enter the repository as owner/repo — for example yourname/lrk-website.");
      return;
    }
    const branch = branchInput.trim();
    if (!isValidBranchName(branch)) {
      setConnectError("Enter a valid branch name, for example main.");
      return;
    }
    const token = tokenInput.trim();
    if (!token) {
      setConnectError("Paste your GitHub fine-grained access token.");
      return;
    }

    const conn: RepoConnection = { ...repo, branch, token };
    setBusy("connect");
    try {
      const file = await fetchPricingFile(conn, PRICING_FILE_PATH);
      const data = parsePricingFile(file.text);
      writeStorage("local", STORAGE_KEYS.repo, `${repo.owner}/${repo.repo}`);
      writeStorage("local", STORAGE_KEYS.branch, branch);
      writeStorage("session", STORAGE_KEYS.token, token);
      setSession({
        conn,
        sha: file.sha,
        htmlUrl: file.htmlUrl,
        baseline: data,
        draft: buildDraft(data, productSlugs),
        samplePricing: data.samplePricing,
      });
      setActionError(null);
      setNotice(null);
      setQuery("");
      setCategoryFilter("all");
      setChangedOnly(false);
    } catch (error) {
      setConnectError(describeError(error));
    } finally {
      setBusy(null);
    }
  }

  async function handleReload() {
    if (!session || busy) return;
    setBusy("reload");
    setActionError(null);
    setNotice(null);
    try {
      const file = await fetchPricingFile(session.conn, PRICING_FILE_PATH);
      const data = parsePricingFile(file.text);
      setSession({
        ...session,
        sha: file.sha,
        htmlUrl: file.htmlUrl,
        baseline: data,
        draft: buildDraft(data, productSlugs),
        samplePricing: data.samplePricing,
      });
    } catch (error) {
      setActionError(describeError(error));
    } finally {
      setBusy(null);
    }
  }

  async function handlePublish() {
    if (!session || busy || unknownSlugs.length > 0) return;
    const currentValidation = validatePricingDraft(
      productSlugs,
      session.draft,
      session.samplePricing,
    );
    if (!currentValidation.isValid) return;

    const nextData = buildPricingFile(productSlugs, session.draft, session.samplePricing);
    const text = serializePricingFile(nextData, productSlugs);
    const message = buildCommitMessage(session.baseline, nextData, productSlugs);

    setBusy("publish");
    setActionError(null);
    setNotice(null);
    try {
      const result = await commitPricingFile(session.conn, {
        path: PRICING_FILE_PATH,
        text,
        sha: session.sha,
        message,
      });
      setSession({
        ...session,
        sha: result.contentSha,
        baseline: nextData,
        draft: buildDraft(nextData, productSlugs),
        samplePricing: nextData.samplePricing,
      });
      setChangedOnly(false);
      setNotice({
        commitSha: result.commitSha,
        commitUrl: result.commitUrl,
        message,
      });
    } catch (error) {
      setActionError(describeError(error));
    } finally {
      setBusy(null);
    }
  }

  function editRow(slug: string, field: keyof PriceDraft, rawValue: string) {
    if (!session) return;
    const digits = rawValue.replace(/\D/g, "").slice(0, MAX_PRICE_DIGITS);
    setSession({
      ...session,
      draft: {
        ...session.draft,
        [slug]: { ...session.draft[slug], [field]: digits },
      },
    });
    setNotice(null);
  }

  function resetRow(slug: string) {
    if (!session) return;
    const base = session.baseline.prices[slug];
    setSession({
      ...session,
      draft: {
        ...session.draft,
        [slug]: base
          ? { mrp: String(base.mrp), price: String(base.price) }
          : { mrp: "", price: "" },
      },
    });
    setNotice(null);
  }

  function discardAll() {
    if (!session) return;
    setSession({
      ...session,
      draft: buildDraft(session.baseline, productSlugs),
      samplePricing: session.baseline.samplePricing,
    });
    setNotice(null);
  }

  function toggleSamplePricing() {
    if (!session) return;
    setSession({ ...session, samplePricing: !session.samplePricing });
    setNotice(null);
  }

  function clearFilters() {
    setQuery("");
    setCategoryFilter("all");
    setChangedOnly(false);
  }

  function handleSignOut() {
    if (busy) return;
    writeStorage("session", STORAGE_KEYS.token, null);
    setSession(null);
    setTokenInput("");
    setShowToken(false);
    setActionError(null);
    setNotice(null);
    setConnectError(null);
    setQuery("");
    setCategoryFilter("all");
    setChangedOnly(false);
  }

  const tableGrid =
    "md:grid-cols-[minmax(0,1.7fr)_minmax(0,1fr)_minmax(0,1fr)_minmax(0,1fr)]";

  return (
    <>
      <PageHero
        eyebrow="Private owner editor"
        title={
          <>
            Price list <span className="serif-accent text-gold-300">editor.</span>
          </>
        }
        description="Update Actual MRP and LRK giving prices, or switch the sample-pricing preview on or off — right from the browser. Publishing saves the change to your website repository and your host rebuilds the site automatically."
        breadcrumbs={[{ name: "Price list editor", href: "/admin/" }]}
      />

      <section className="bg-paper pb-20 pt-10 sm:pt-12 lg:pb-24">
        <div className="container-lrk">
          {!session ? (
            <div className="grid gap-6 lg:grid-cols-12 lg:gap-8">
              <div className="lg:col-span-7">
                <div className="card-surface p-6 sm:p-8">
                  <p className="eyebrow eyebrow-plain text-[0.64rem]">Step 1</p>
                  <h2 className="mt-2 font-display text-[1.5rem] font-bold tracking-[-0.025em] text-forest-900">
                    Connect to your price file
                  </h2>
                  <p className="mt-2.5 text-[0.9rem] leading-relaxed text-ink-600">
                    Sign in with a GitHub token that has read and write access to your website
                    repository. Nothing can be changed without it.
                  </p>

                  <form onSubmit={handleConnect} noValidate className="mt-6 space-y-5">
                    <div className="grid gap-5 sm:grid-cols-2">
                      <div>
                        <label htmlFor="admin-repo" className="field-label">
                          GitHub repository <span className="text-gold-700">*</span>
                        </label>
                        <input
                          id="admin-repo"
                          name="admin-repo"
                          type="text"
                          className="field-input"
                          placeholder="yourname/lrk-website"
                          value={repoInput}
                          onChange={(event) => setRepoInput(event.target.value)}
                          autoComplete="off"
                          autoCapitalize="none"
                          spellCheck={false}
                          aria-required="true"
                        />
                        <p className="field-hint">
                          The repository that holds this website’s code, as owner/repo.
                        </p>
                      </div>
                      <div>
                        <label htmlFor="admin-branch" className="field-label">
                          Branch <span className="text-gold-700">*</span>
                        </label>
                        <input
                          id="admin-branch"
                          name="admin-branch"
                          type="text"
                          className="field-input"
                          placeholder="main"
                          value={branchInput}
                          onChange={(event) => setBranchInput(event.target.value)}
                          autoComplete="off"
                          autoCapitalize="none"
                          spellCheck={false}
                          aria-required="true"
                        />
                        <p className="field-hint">
                          The branch your hosting provider builds and publishes.
                        </p>
                      </div>
                    </div>

                    <div>
                      <label htmlFor="admin-token" className="field-label">
                        GitHub fine-grained token <span className="text-gold-700">*</span>
                      </label>
                      <div className="relative">
                        <input
                          id="admin-token"
                          name="admin-token"
                          type={showToken ? "text" : "password"}
                          className="field-input pr-20"
                          placeholder="github_pat_…"
                          value={tokenInput}
                          onChange={(event) => setTokenInput(event.target.value)}
                          autoComplete="off"
                          autoCapitalize="none"
                          spellCheck={false}
                          aria-required="true"
                          aria-describedby="admin-token-hint"
                        />
                        <button
                          type="button"
                          onClick={() => setShowToken((value) => !value)}
                          aria-pressed={showToken}
                          aria-label={showToken ? "Hide token" : "Show token"}
                          className="absolute right-2 top-1/2 inline-flex min-h-9 -translate-y-1/2 items-center rounded-full px-3 font-display text-[0.74rem] font-bold text-emerald-800 transition-colors hover:bg-sage-50"
                        >
                          {showToken ? "Hide" : "Show"}
                        </button>
                      </div>
                      <p id="admin-token-hint" className="field-hint">
                        Needs{" "}
                        <strong className="font-semibold text-ink-700">
                          Repository permissions → Contents: Read and write
                        </strong>{" "}
                        on this repository. The token stays in this browser tab, is sent only to
                        api.github.com, and is never added to the website.
                      </p>
                    </div>

                    {connectError && (
                      <div
                        role="alert"
                        className="flex items-start gap-2.5 rounded-2xl border border-danger/25 bg-danger-soft px-4 py-3 text-[0.86rem] leading-relaxed text-ink-800"
                      >
                        <AlertCircle
                          className="mt-0.5 h-4 w-4 shrink-0 text-danger"
                          aria-hidden="true"
                        />
                        <p>{connectError}</p>
                      </div>
                    )}

                    <div className="flex flex-wrap items-center gap-x-5 gap-y-3">
                      <button type="submit" className="btn btn-primary" disabled={busy === "connect"}>
                        {busy === "connect" ? (
                          <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                        ) : (
                          <ShieldCheck className="h-4 w-4" aria-hidden="true" />
                        )}
                        {busy === "connect" ? "Loading price list…" : "Load price list"}
                      </button>
                      <a
                        href="https://github.com/settings/personal-access-tokens/new"
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1.5 font-display text-[0.8rem] font-bold text-emerald-800 underline decoration-gold-400 decoration-2 underline-offset-4 transition-colors hover:text-forest-900"
                      >
                        Create a fine-grained token
                        <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                      </a>
                    </div>
                  </form>
                </div>
              </div>

              <aside className="lg:col-span-5">
                <div className="rounded-[1.6rem] border border-gold-400/50 bg-gradient-to-br from-gold-100/70 via-ivory-50 to-ivory-50 p-6 shadow-card sm:p-7">
                  <p className="eyebrow eyebrow-plain text-[0.64rem]">How publishing works</p>
                  <h2 className="mt-2 font-display text-[1.3rem] font-bold tracking-[-0.02em] text-forest-900">
                    Edit here, rebuild automatically.
                  </h2>
                  <ol className="mt-5 space-y-4">
                    {[
                      {
                        title: "Load",
                        body: "Prices are read live from content/pricing.json in your repository.",
                      },
                      {
                        title: "Edit",
                        body: "Change the Actual MRP or LRK giving price for any product. The discount % and amount saved preview instantly.",
                      },
                      {
                        title: "Publish to website",
                        body: "Saves a Git commit to your repository. Your host (Netlify, Cloudflare Pages, Vercel, etc.) rebuilds and the live site updates — usually in 1–3 minutes.",
                      },
                    ].map((step, index) => (
                      <li key={step.title} className="flex items-start gap-3.5">
                        <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-forest-900 font-display text-[0.72rem] font-extrabold text-gold-300">
                          {index + 1}
                        </span>
                        <div>
                          <p className="font-display text-[0.9rem] font-bold text-forest-900">
                            {step.title}
                          </p>
                          <p className="mt-1 text-[0.84rem] leading-relaxed text-ink-600">
                            {step.body}
                          </p>
                        </div>
                      </li>
                    ))}
                  </ol>
                  <div className="mt-6 rounded-2xl border border-line bg-card/80 px-4 py-3.5 text-[0.8rem] leading-relaxed text-ink-600">
                    <p className="font-semibold text-ink-800">Good to know</p>
                    <ul className="mt-1.5 list-disc space-y-1 pl-4">
                      <li>
                        This screen edits prices and the preview-mode switch only. Product names,
                        photos and page text stay in the code for now.
                      </li>
                      <li>
                        Your hosting must be connected to this GitHub repository so a commit
                        triggers a rebuild.
                      </li>
                      <li>This page is hidden from search engines and not linked in the site menu.</li>
                    </ul>
                  </div>
                </div>
              </aside>
            </div>
          ) : (
            <>
              {/* Connection details */}
              <div className="card-surface p-5 sm:p-6">
                <div className="flex flex-col gap-5 lg:flex-row lg:items-center lg:justify-between">
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="inline-flex items-center gap-1.5 rounded-full border border-sage-200 bg-sage-50 px-3 py-1 font-display text-[0.68rem] font-bold text-emerald-800">
                        <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
                        Connected
                      </span>
                      <span className="rounded-full border border-line bg-ivory-50 px-3 py-1 font-mono text-[0.72rem] font-medium text-ink-700">
                        {session.conn.owner}/{session.conn.repo}
                      </span>
                      <span className="rounded-full border border-line bg-ivory-50 px-3 py-1 font-mono text-[0.72rem] font-medium text-ink-700">
                        {session.conn.branch}
                      </span>
                      <span className="rounded-full border border-line bg-ivory-50 px-3 py-1 font-mono text-[0.72rem] font-medium text-ink-700">
                        {PRICING_FILE_PATH}
                      </span>
                    </div>
                    <p className="mt-2 text-[0.8rem] text-ink-500">
                      Loaded file version{" "}
                      <span className="font-mono text-ink-700">{shortSha(session.sha)}</span>
                      {session.htmlUrl && (
                        <>
                          {" · "}
                          <a
                            href={session.htmlUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="font-semibold text-emerald-800 underline decoration-gold-400 decoration-2 underline-offset-4 hover:text-forest-900"
                          >
                            View price file on GitHub
                          </a>
                        </>
                      )}
                    </p>
                  </div>
                  <div className="flex flex-wrap items-center gap-2.5">
                    <button
                      type="button"
                      onClick={handleReload}
                      disabled={busy !== null}
                      className="btn btn-outline-dark btn-sm"
                      title="Loads the latest file from GitHub and discards unsaved edits"
                    >
                      {busy === "reload" ? (
                        <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                      ) : (
                        <RotateCcw className="h-4 w-4" aria-hidden="true" />
                      )}
                      {busy === "reload" ? "Reloading…" : "Reload from GitHub"}
                    </button>
                    <button
                      type="button"
                      onClick={handleSignOut}
                      disabled={busy !== null}
                      className="inline-flex min-h-10 items-center justify-center rounded-full px-3 font-display text-[0.8rem] font-bold text-ink-600 underline decoration-line-strong underline-offset-4 transition-colors hover:text-forest-900"
                    >
                      {dirty ? "Sign out & discard changes" : "Sign out"}
                    </button>
                  </div>
                </div>
                <p className="mt-3 text-[0.76rem] leading-relaxed text-ink-500">
                  Reloading replaces any unsaved edits with the latest file on GitHub. The
                  repository and branch are remembered in this browser; the token is kept only for
                  this browser session.
                </p>
              </div>

              {/* Publish result / errors */}
              {notice && (
                <div
                  role="status"
                  aria-live="polite"
                  className="mt-5 flex flex-col gap-3 rounded-2xl border border-success/30 bg-success-soft px-4 py-4 sm:flex-row sm:items-start sm:justify-between sm:px-5"
                >
                  <div className="flex items-start gap-3">
                    <CheckCircle2
                      className="mt-0.5 h-5 w-5 shrink-0 text-success"
                      aria-hidden="true"
                    />
                    <div>
                      <p className="font-display text-[0.92rem] font-bold text-forest-900">
                        Published to GitHub — commit {shortSha(notice.commitSha)}
                      </p>
                      <p className="mt-1 text-[0.86rem] leading-relaxed text-ink-700">
                        “{notice.message}” was committed. Your host will rebuild the website; the
                        updated prices usually appear on the live site within 1–3 minutes.
                      </p>
                    </div>
                  </div>
                  {notice.commitUrl && (
                    <a
                      href={notice.commitUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="btn btn-outline-dark btn-sm shrink-0"
                    >
                      View commit
                      <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                    </a>
                  )}
                </div>
              )}

              {actionError && (
                <div
                  role="alert"
                  className="mt-5 flex items-start gap-2.5 rounded-2xl border border-danger/25 bg-danger-soft px-4 py-3.5 text-[0.88rem] leading-relaxed text-ink-800 sm:px-5"
                >
                  <AlertCircle
                    className="mt-0.5 h-4.5 w-4.5 shrink-0 text-danger"
                    aria-hidden="true"
                  />
                  <div>
                    <p className="font-display text-[0.88rem] font-bold text-ink-900">
                      Could not complete that action
                    </p>
                    <p className="mt-0.5">{actionError}</p>
                  </div>
                </div>
              )}

              {unknownSlugs.length > 0 && (
                <div
                  role="alert"
                  className="mt-5 flex items-start gap-2.5 rounded-2xl border border-danger/25 bg-danger-soft px-4 py-3.5 text-[0.88rem] leading-relaxed text-ink-800 sm:px-5"
                >
                  <AlertCircle
                    className="mt-0.5 h-4.5 w-4.5 shrink-0 text-danger"
                    aria-hidden="true"
                  />
                  <div>
                    <p className="font-display text-[0.88rem] font-bold text-ink-900">
                      The price file has entries for unknown products
                    </p>
                    <p className="mt-0.5">
                      content/pricing.json contains prices for products that are not in the
                      catalogue: {unknownSlugs.join(", ")}. Remove those entries on GitHub and
                      reload before publishing from here.
                    </p>
                  </div>
                </div>
              )}

              {/* Preview mode switch */}
              <div
                className={cn(
                  "mt-5 rounded-[1.6rem] border p-5 sm:p-6",
                  session.samplePricing
                    ? "border-gold-400/70 bg-gradient-to-br from-gold-100/70 via-ivory-50 to-ivory-50"
                    : "border-emerald-700/25 bg-sage-50",
                )}
              >
                <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <p className="eyebrow eyebrow-plain text-[0.62rem]">Pricing display mode</p>
                      {sampleChanged && (
                        <span className="rounded-full border border-gold-500/60 bg-ivory-50 px-2.5 py-0.5 font-display text-[0.6rem] font-extrabold uppercase tracking-[0.12em] text-gold-700">
                          Unsaved change
                        </span>
                      )}
                    </div>
                    <h2
                      id="preview-mode-label"
                      className="mt-2 font-display text-[1.2rem] font-bold tracking-[-0.02em] text-forest-900"
                    >
                      {session.samplePricing
                        ? "Preview mode is ON — prices are samples"
                        : "Preview mode is OFF — prices are shown as final"}
                    </h2>
                    <p className="mt-2 max-w-3xl text-[0.88rem] leading-relaxed text-ink-600">
                      {session.samplePricing
                        ? "The website shows the “Preview pricing” bar and “Sample price” markers, and keeps prices out of Google/search metadata and structured data. Keep this on while any figure below is still a placeholder."
                        : "The preview bar and sample markers are removed, and prices are included in product metadata and Google structured data as INR offers. Only switch this off when every price below is final and approved."}
                    </p>
                  </div>
                  <div className="flex shrink-0 items-center gap-3 sm:flex-col sm:items-end sm:gap-2">
                    <button
                      type="button"
                      role="switch"
                      aria-checked={session.samplePricing}
                      aria-labelledby="preview-mode-label"
                      onClick={toggleSamplePricing}
                      disabled={busy !== null}
                      className={cn(
                        "relative h-8 w-14 shrink-0 rounded-full border transition-colors",
                        session.samplePricing
                          ? "border-gold-500 bg-gold-500"
                          : "border-emerald-800 bg-emerald-800",
                      )}
                    >
                      <span
                        aria-hidden="true"
                        className={cn(
                          "absolute top-1/2 h-6 w-6 -translate-y-1/2 rounded-full bg-white shadow transition-all",
                          session.samplePricing ? "left-1" : "left-7",
                        )}
                      />
                    </button>
                    <span className="font-display text-[0.74rem] font-bold text-ink-700">
                      {session.samplePricing ? "Sample prices" : "Final prices"}
                    </span>
                  </div>
                </div>
              </div>

              {/* Change summary and publish */}
              <div className="mt-5 rounded-[1.6rem] border border-line bg-card p-5 shadow-card sm:p-6">
                <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
                  <div>
                    <p className="font-display text-[1.02rem] font-bold text-forest-900">
                      {dirty ? (
                        <>
                          {changedSlugs.length > 0
                            ? `${changedSlugs.length} price ${changedSlugs.length === 1 ? "change" : "changes"}`
                            : "No price changes"}
                          {changedSlugs.length > 0 && sampleChanged ? " + " : ""}
                          {sampleChanged ? "preview mode change" : ""}
                          <span className="font-medium text-ink-500"> · not published yet</span>
                        </>
                      ) : (
                        "No unpublished changes"
                      )}
                    </p>
                    <p className="mt-1 text-[0.84rem] text-ink-600">
                      {validation?.isValid === false
                        ? `${validation.errorCount} ${validation.errorCount === 1 ? "row needs" : "rows need"} attention before you can publish.`
                        : dirty
                          ? "Review the highlighted rows, then publish to commit the file to GitHub."
                          : "Edit a price or switch preview mode to make a change."}
                    </p>
                  </div>
                  <div className="flex flex-wrap items-center gap-2.5">
                    {dirty && (
                      <button
                        type="button"
                        onClick={discardAll}
                        disabled={busy !== null}
                        className="btn btn-outline-dark btn-sm"
                      >
                        <RotateCcw className="h-4 w-4" aria-hidden="true" />
                        Discard changes
                      </button>
                    )}
                    <button
                      type="button"
                      onClick={handlePublish}
                      disabled={!canPublish}
                      className="btn btn-primary"
                    >
                      {busy === "publish" ? (
                        <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                      ) : (
                        <Send className="h-4 w-4" aria-hidden="true" />
                      )}
                      {busy === "publish" ? "Publishing…" : "Publish to website"}
                    </button>
                  </div>
                </div>
              </div>

              {/* Price rows */}
              <div className="mt-5 rounded-[1.6rem] border border-line bg-card shadow-card">
                <div className="flex flex-col gap-3 border-b border-line px-4 py-4 sm:px-5 lg:flex-row lg:items-end lg:justify-between">
                  <div className="grid flex-1 gap-3 sm:grid-cols-2 lg:max-w-2xl">
                    <div>
                      <label htmlFor="admin-search" className="sr-only">
                        Search products
                      </label>
                      <div className="relative">
                        <Search
                          className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-400"
                          aria-hidden="true"
                        />
                        <input
                          id="admin-search"
                          type="search"
                          value={query}
                          onChange={(event) => setQuery(event.target.value)}
                          placeholder="Search product, code, type or category"
                          className="field-input h-11 min-h-0 py-2 pl-10 pr-3 text-[0.88rem]"
                        />
                      </div>
                    </div>
                    <div>
                      <label htmlFor="admin-category" className="sr-only">
                        Filter by category
                      </label>
                      <select
                        id="admin-category"
                        value={categoryFilter}
                        onChange={(event) => setCategoryFilter(event.target.value)}
                        className="field-input h-11 min-h-0 py-2 pr-10 text-[0.88rem]"
                      >
                        <option value="all">All categories</option>
                        {catalogCategories.map((category) => (
                          <option key={category.slug} value={category.slug}>
                            {category.name}
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>
                  <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
                    <label className="inline-flex cursor-pointer items-center gap-2 text-[0.84rem] font-medium text-ink-700">
                      <input
                        type="checkbox"
                        checked={changedOnly}
                        onChange={(event) => setChangedOnly(event.target.checked)}
                        disabled={changedSlugs.length === 0 && !changedOnly}
                        className="h-4 w-4 accent-emerald-800"
                      />
                      Changed only{changedSlugs.length > 0 ? ` (${changedSlugs.length})` : ""}
                    </label>
                    <span className="text-[0.8rem] text-ink-500" role="status" aria-live="polite">
                      Showing {filteredRows.length} of {catalogRows.length}
                    </span>
                  </div>
                </div>

                <div
                  className={cn(
                    "hidden gap-4 border-b border-line px-5 py-2.5 md:grid",
                    tableGrid,
                  )}
                  aria-hidden="true"
                >
                  <span className="text-[0.64rem] font-extrabold uppercase tracking-[0.16em] text-ink-500">
                    Product
                  </span>
                  <span className="text-[0.64rem] font-extrabold uppercase tracking-[0.16em] text-ink-500">
                    Actual MRP (₹)
                  </span>
                  <span className="text-[0.64rem] font-extrabold uppercase tracking-[0.16em] text-ink-500">
                    LRK giving price (₹)
                  </span>
                  <span className="text-[0.64rem] font-extrabold uppercase tracking-[0.16em] text-ink-500">
                    Discount preview
                  </span>
                </div>

                {filteredRows.length === 0 ? (
                  <div className="px-5 py-12 text-center">
                    <p className="font-display text-[1rem] font-bold text-forest-900">
                      No products match these filters
                    </p>
                    <p className="mt-1.5 text-[0.86rem] text-ink-600">
                      Try a different search or clear the filters.
                    </p>
                    <button
                      type="button"
                      onClick={clearFilters}
                      className="btn btn-outline-dark btn-sm mt-4"
                    >
                      <X className="h-3.5 w-3.5" aria-hidden="true" />
                      Clear filters
                    </button>
                  </div>
                ) : (
                  <ul className="divide-y divide-line/80">
                    {filteredRows.map((row) => {
                      const draftRow = session.draft[row.slug] ?? { mrp: "", price: "" };
                      const errors = validation?.rowErrors[row.slug];
                      const base = session.baseline.prices[row.slug];
                      const changed = changedSet.has(row.slug);
                      const mrpId = `admin-mrp-${row.slug}`;
                      const priceId = `admin-price-${row.slug}`;

                      return (
                        <li
                          key={row.slug}
                          data-slug={row.slug}
                          className={cn("px-4 py-4 sm:px-5", changed && "bg-gold-100/25")}
                        >
                          <div className={cn("grid gap-3.5 md:items-start md:gap-4", tableGrid)}>
                            {/* Product */}
                            <div className="min-w-0">
                              <div className="flex flex-wrap items-center gap-2">
                                <p className="font-display text-[0.92rem] font-bold leading-snug text-forest-900">
                                  {row.name}
                                </p>
                                {changed && (
                                  <span className="inline-flex items-center gap-1 rounded-full border border-gold-500/60 bg-gold-100 px-2 py-0.5 font-display text-[0.58rem] font-extrabold uppercase tracking-[0.1em] text-gold-700">
                                    <PencilLine className="h-2.5 w-2.5" aria-hidden="true" />
                                    Unsaved
                                  </span>
                                )}
                              </div>
                              <p className="mt-1 text-[0.76rem] text-ink-500">
                                {row.code ? `Code ${row.code} · ` : ""}
                                {row.categoryName} · {row.type}
                              </p>
                              {changed && (
                                <p className="mt-1.5 text-[0.76rem] leading-relaxed text-ink-600">
                                  {base ? (
                                    <>
                                      On GitHub now: MRP{" "}
                                      <span className="font-semibold text-ink-800">
                                        {formatINR(base.mrp)}
                                      </span>
                                      , giving price{" "}
                                      <span className="font-semibold text-ink-800">
                                        {formatINR(base.price)}
                                      </span>
                                    </>
                                  ) : (
                                    "Not in the price file on GitHub yet."
                                  )}{" "}
                                  <button
                                    type="button"
                                    onClick={() => resetRow(row.slug)}
                                    className="font-display text-[0.74rem] font-bold text-emerald-800 underline decoration-gold-400 decoration-2 underline-offset-2 hover:text-forest-900"
                                  >
                                    Reset row
                                  </button>
                                </p>
                              )}
                            </div>

                            {/* Actual MRP */}
                            <div className="min-w-0">
                              <label
                                htmlFor={mrpId}
                                className="mb-1 block font-display text-[0.68rem] font-bold uppercase tracking-[0.1em] text-ink-500 md:sr-only"
                              >
                                Actual MRP (₹)
                              </label>
                              <div className="relative">
                                <span
                                  aria-hidden="true"
                                  className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-[0.84rem] font-semibold text-ink-400"
                                >
                                  ₹
                                </span>
                                <input
                                  id={mrpId}
                                  type="text"
                                  inputMode="numeric"
                                  autoComplete="off"
                                  pattern="[0-9]*"
                                  maxLength={MAX_PRICE_DIGITS}
                                  placeholder="MRP"
                                  value={draftRow.mrp}
                                  onChange={(event) =>
                                    editRow(row.slug, "mrp", event.target.value)
                                  }
                                  aria-invalid={errors?.mrp ? "true" : undefined}
                                  aria-describedby={errors?.mrp ? `${mrpId}-error` : undefined}
                                  className="field-input h-11 min-h-0 py-2 pl-7 pr-3 font-display text-[0.95rem] font-bold tabular-nums text-forest-900"
                                />
                              </div>
                              {errors?.mrp && (
                                <p id={`${mrpId}-error`} className="field-error">
                                  <AlertCircle
                                    className="mt-0.5 h-3.5 w-3.5 shrink-0"
                                    aria-hidden="true"
                                  />
                                  {errors.mrp}
                                </p>
                              )}
                            </div>

                            {/* LRK giving price */}
                            <div className="min-w-0">
                              <label
                                htmlFor={priceId}
                                className="mb-1 block font-display text-[0.68rem] font-bold uppercase tracking-[0.1em] text-ink-500 md:sr-only"
                              >
                                LRK giving price (₹)
                              </label>
                              <div className="relative">
                                <span
                                  aria-hidden="true"
                                  className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-[0.84rem] font-semibold text-ink-400"
                                >
                                  ₹
                                </span>
                                <input
                                  id={priceId}
                                  type="text"
                                  inputMode="numeric"
                                  autoComplete="off"
                                  pattern="[0-9]*"
                                  maxLength={MAX_PRICE_DIGITS}
                                  placeholder="Giving price"
                                  value={draftRow.price}
                                  onChange={(event) =>
                                    editRow(row.slug, "price", event.target.value)
                                  }
                                  aria-invalid={errors?.price ? "true" : undefined}
                                  aria-describedby={errors?.price ? `${priceId}-error` : undefined}
                                  className="field-input h-11 min-h-0 py-2 pl-7 pr-3 font-display text-[0.95rem] font-bold tabular-nums text-forest-900"
                                />
                              </div>
                              {errors?.price && (
                                <p id={`${priceId}-error`} className="field-error">
                                  <AlertCircle
                                    className="mt-0.5 h-3.5 w-3.5 shrink-0"
                                    aria-hidden="true"
                                  />
                                  {errors.price}
                                </p>
                              )}
                            </div>

                            {/* Discount preview */}
                            <div className="min-w-0">
                              <span className="mb-1 block font-display text-[0.68rem] font-bold uppercase tracking-[0.1em] text-ink-500 md:sr-only">
                                Discount preview
                              </span>
                              <div className="flex min-h-11 flex-col justify-center">
                                <DiscountPreview mrp={draftRow.mrp} price={draftRow.price} />
                              </div>
                            </div>
                          </div>
                        </li>
                      );
                    })}
                  </ul>
                )}
              </div>

              <p className="mt-4 text-[0.8rem] leading-relaxed text-ink-500">
                Amounts are whole rupees. Keep the giving price at or below MRP. While preview
                mode is on, every product needs a discount (giving price below MRP). Product names,
                photos and other page text are still updated in the code for now.
              </p>
            </>
          )}
        </div>
      </section>
    </>
  );
}
