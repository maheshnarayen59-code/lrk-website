"use client";

import { useEffect, useMemo, useState } from "react";
import {
  AlertCircle,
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
  buildDraft,
  findUnknownSlugs,
  getChangedSlugs,
  parseAmountInput,
  validatePricingDraft,
  type PriceDraft,
  type PricingDraft,
  type PricingFileData,
} from "@/lib/admin-pricing";
import { formatINR, getPriceBreakdown } from "@/lib/pricing";
import { cn } from "@/lib/utils";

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
  sha: string;
  baseline: PricingFileData;
  draft: PricingDraft;
  samplePricing: boolean;
};

type Busy = "connect" | "reload" | "publish" | null;

type PriceResponse = { sha: string; data: PricingFileData };

class ApiError extends Error {
  constructor(
    message: string,
    readonly status: number,
  ) {
    super(message);
  }
}

async function callApi<T>(path: string, method = "GET", body?: unknown): Promise<T> {
  const response = await fetch(path, {
    method,
    cache: "no-store",
    headers: body ? { "Content-Type": "application/json" } : undefined,
    body: body ? JSON.stringify(body) : undefined,
  }).catch(() => null);
  if (!response) throw new ApiError("Could not reach the website. Check your internet.", 0);
  const payload = await response.json().catch(() => null);
  if (!response.ok) {
    throw new ApiError(payload?.error ?? "Something went wrong. Please try again.", response.status);
  }
  return payload as T;
}

function describeError(error: unknown): string {
  return error instanceof ApiError ? error.message : "Something went wrong. Please try again.";
}

function toSession({ sha, data }: PriceResponse): EditorSession {
  return {
    sha,
    baseline: data,
    draft: buildDraft(data, productSlugs),
    samplePricing: data.samplePricing,
  };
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

export function AdminPriceEditor() {
  // Sign-in form
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);

  // Loaded editor session
  const [session, setSession] = useState<EditorSession | null>(null);
  const [busy, setBusy] = useState<Busy>(null);
  const [connectError, setConnectError] = useState<string | null>(null);
  const [actionError, setActionError] = useState<string | null>(null);
  const [notice, setNotice] = useState(false);

  // Stay signed in after a page reload.
  useEffect(() => {
    callApi<PriceResponse>("/api/admin/pricing/")
      .then((result) => setSession(toSession(result)))
      .catch(() => {});
  }, []);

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
    if (!email.trim() || !password) {
      setConnectError("Enter your email and password.");
      return;
    }
    setBusy("connect");
    try {
      await callApi("/api/admin/login/", "POST", { email, password });
      setSession(toSession(await callApi<PriceResponse>("/api/admin/pricing/")));
      setPassword("");
      setActionError(null);
      setNotice(false);
      clearFilters();
    } catch (error) {
      setConnectError(describeError(error));
    } finally {
      setBusy(null);
    }
  }

  /** An expired sign-in returns the owner to the form. */
  function handleActionError(error: unknown) {
    if (error instanceof ApiError && error.status === 401) {
      setSession(null);
      setConnectError("Your sign-in expired. Please sign in again.");
    } else {
      setActionError(describeError(error));
    }
  }

  async function handleReload() {
    if (!session || busy) return;
    setBusy("reload");
    setActionError(null);
    setNotice(false);
    try {
      setSession(toSession(await callApi<PriceResponse>("/api/admin/pricing/")));
    } catch (error) {
      handleActionError(error);
    } finally {
      setBusy(null);
    }
  }

  async function handlePublish() {
    if (!session || busy || unknownSlugs.length > 0) return;
    setBusy("publish");
    setActionError(null);
    setNotice(false);
    try {
      const result = await callApi<PriceResponse>("/api/admin/pricing/", "PUT", {
        sha: session.sha,
        samplePricing: session.samplePricing,
        draft: session.draft,
      });
      setSession(toSession(result));
      setChangedOnly(false);
      setNotice(true);
    } catch (error) {
      handleActionError(error);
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
    setNotice(false);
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
    setNotice(false);
  }

  function discardAll() {
    if (!session) return;
    setSession({
      ...session,
      draft: buildDraft(session.baseline, productSlugs),
      samplePricing: session.baseline.samplePricing,
    });
    setNotice(false);
  }

  function toggleSamplePricing() {
    if (!session) return;
    setSession({ ...session, samplePricing: !session.samplePricing });
    setNotice(false);
  }

  function clearFilters() {
    setQuery("");
    setCategoryFilter("all");
    setChangedOnly(false);
  }

  function handleSignOut() {
    if (busy) return;
    void callApi("/api/admin/login/", "DELETE").catch(() => {});
    setSession(null);
    setPassword("");
    setShowPassword(false);
    setActionError(null);
    setNotice(false);
    setConnectError(null);
    clearFilters();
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
        description="Update Actual MRP and LRK giving prices, or switch the sample-pricing preview on or off — right from the browser. After you publish, the website updates itself automatically."
        breadcrumbs={[{ name: "Price list editor", href: "/priceupdate/" }]}
      />

      <section className="bg-paper pb-20 pt-10 sm:pt-12 lg:pb-24">
        <div className="container-lrk">
          {!session ? (
            <div className="mx-auto max-w-md">
              <div className="card-surface p-6 sm:p-8">
                <h2 className="font-display text-[1.5rem] font-bold tracking-[-0.025em] text-forest-900">
                  Sign in
                </h2>
                <form onSubmit={handleConnect} noValidate className="mt-6 space-y-5">
                  <div>
                    <label htmlFor="admin-email" className="field-label">
                      Email <span className="text-gold-700">*</span>
                    </label>
                    <input
                      id="admin-email"
                      name="email"
                      type="email"
                      className="field-input"
                      value={email}
                      onChange={(event) => setEmail(event.target.value)}
                      autoComplete="username"
                      autoCapitalize="none"
                      spellCheck={false}
                      aria-required="true"
                    />
                  </div>

                  <div>
                    <label htmlFor="admin-password" className="field-label">
                      Password <span className="text-gold-700">*</span>
                    </label>
                    <div className="relative">
                      <input
                        id="admin-password"
                        name="password"
                        type={showPassword ? "text" : "password"}
                        className="field-input pr-20"
                        value={password}
                        onChange={(event) => setPassword(event.target.value)}
                        autoComplete="current-password"
                        autoCapitalize="none"
                        spellCheck={false}
                        aria-required="true"
                      />
                      <button
                        type="button"
                        onClick={() => setShowPassword((value) => !value)}
                        aria-pressed={showPassword}
                        aria-label={showPassword ? "Hide password" : "Show password"}
                        className="absolute right-2 top-1/2 inline-flex min-h-9 -translate-y-1/2 items-center rounded-full px-3 font-display text-[0.74rem] font-bold text-emerald-800 transition-colors hover:bg-sage-50"
                      >
                        {showPassword ? "Hide" : "Show"}
                      </button>
                    </div>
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

                  <button type="submit" className="btn btn-primary" disabled={busy === "connect"}>
                    {busy === "connect" ? (
                      <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                    ) : (
                      <ShieldCheck className="h-4 w-4" aria-hidden="true" />
                    )}
                    {busy === "connect" ? "Signing in…" : "Sign in"}
                  </button>
                </form>
              </div>
            </div>
          ) : (
            <>
              {/* Connection details */}
              <div className="card-surface p-5 sm:p-6">
                <div className="flex flex-col gap-5 lg:flex-row lg:items-center lg:justify-between">
                  <div className="min-w-0">
                    <span className="inline-flex items-center gap-1.5 rounded-full border border-sage-200 bg-sage-50 px-3 py-1 font-display text-[0.68rem] font-bold text-emerald-800">
                      <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
                      Signed in
                    </span>
                  </div>
                  <div className="flex flex-wrap items-center gap-2.5">
                    <button
                      type="button"
                      onClick={handleReload}
                      disabled={busy !== null}
                      className="btn btn-outline-dark btn-sm"
                      title="Loads the latest saved prices and discards unsaved edits"
                    >
                      {busy === "reload" ? (
                        <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                      ) : (
                        <RotateCcw className="h-4 w-4" aria-hidden="true" />
                      )}
                      {busy === "reload" ? "Reloading…" : "Reload prices"}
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
                  Reloading replaces any unsaved edits with the latest saved prices.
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
                        Published
                      </p>
                      <p className="mt-1 text-[0.86rem] leading-relaxed text-ink-700">
                        The website is rebuilding. The new prices usually appear within 1–3 minutes.
                      </p>
                    </div>
                  </div>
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
                      The price list has entries for unknown products
                    </p>
                    <p className="mt-0.5">
                      content/pricing.json contains prices for products that are not in the
                      catalogue: {unknownSlugs.join(", ")}. Ask your developer to remove them, then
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
                          ? "Review the highlighted rows, then publish."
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
                                      Live now: MRP{" "}
                                      <span className="font-semibold text-ink-800">
                                        {formatINR(base.mrp)}
                                      </span>
                                      , giving price{" "}
                                      <span className="font-semibold text-ink-800">
                                        {formatINR(base.price)}
                                      </span>
                                    </>
                                  ) : (
                                    "Not in the saved price list yet."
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
