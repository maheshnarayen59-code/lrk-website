"use client";

import { useEffect, useState } from "react";
import {
  AlertCircle,
  CheckCircle2,
  ChevronDown,
  ImageOff,
  Loader2,
  LogOut,
  Plus,
  RotateCcw,
  Search,
  Send,
  ShieldCheck,
  Trash2,
} from "lucide-react";
import { categories, categoryBySlug } from "@/data/categories";
import type { Product } from "@/data/products";
import {
  NEW_PREFIX,
  emptyDraft,
  toDraft,
  validateDraft,
  type DraftErrors,
  type DraftField,
  type ProductDraft,
} from "@/lib/admin-catalogue";
import { MAX_PRICE_DIGITS, parseAmountInput } from "@/lib/admin-pricing";
import { getPriceBreakdown, type ProductPrice } from "@/lib/pricing";
import { cn } from "@/lib/utils";

type CatalogueResponse = {
  sha: string;
  samplePricing: boolean;
  products: Product[];
  prices: Record<string, ProductPrice>;
};

type EditorSession = {
  sha: string;
  baseline: ProductDraft[];
  items: ProductDraft[];
  baseSample: boolean;
  samplePricing: boolean;
};

type Busy = "connect" | "reload" | "publish" | null;

const categorySlugs = categories.map((category) => category.slug);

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

function toSession(response: CatalogueResponse): EditorSession {
  const baseline = response.products.map((product) =>
    toDraft(product, response.prices[product.slug]),
  );
  return {
    sha: response.sha,
    baseline,
    items: baseline,
    baseSample: response.samplePricing,
    samplePricing: response.samplePricing,
  };
}

function sameDraft(a: ProductDraft, b: ProductDraft): boolean {
  return (Object.keys(a) as Array<keyof ProductDraft>).every((key) => a[key] === b[key]);
}

function Alert({ children }: { children: React.ReactNode }) {
  return (
    <div
      role="alert"
      className="flex items-start gap-2.5 rounded-2xl border border-danger/25 bg-danger-soft px-4 py-3 text-[0.86rem] leading-relaxed text-ink-800"
    >
      <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-danger" aria-hidden="true" />
      <p>{children}</p>
    </div>
  );
}

/** Shows the picture at an image URL. Give it a `key` of the URL so errors reset. */
function ImagePreview({ src, className }: { src: string; className?: string }) {
  const [failed, setFailed] = useState(false);
  return (
    <span
      className={cn(
        "flex shrink-0 items-center justify-center overflow-hidden rounded-2xl border border-line bg-white",
        className,
      )}
    >
      {src && !failed ? (
        // eslint-disable-next-line @next/next/no-img-element -- previews any address the owner types
        <img
          src={src}
          alt=""
          loading="lazy"
          onError={() => setFailed(true)}
          className="h-full w-full object-contain"
        />
      ) : (
        <span className="flex flex-col items-center gap-1 p-1 text-center text-[0.7rem] text-ink-400">
          <ImageOff className="h-5 w-5" aria-hidden="true" />
          {className?.includes("aspect-square") && (failed ? "Image could not load" : "No image yet")}
        </span>
      )}
    </span>
  );
}

function Field({
  id,
  label,
  required,
  error,
  hint,
  className,
  children,
}: {
  id: string;
  label: string;
  required?: boolean;
  error?: string;
  hint?: string;
  className?: string;
  children: React.ReactNode;
}) {
  return (
    <div className={cn("min-w-0", className)}>
      <label htmlFor={id} className="field-label">
        {label} {required && <span className="text-gold-700">*</span>}
      </label>
      {children}
      {hint && <p className="field-hint">{hint}</p>}
      {error && (
        <p className="field-error">
          <AlertCircle className="mt-0.5 h-3.5 w-3.5 shrink-0" aria-hidden="true" />
          {error}
        </p>
      )}
    </div>
  );
}

function ProductPanel({
  item,
  errors,
  open,
  status,
  onToggle,
  onChange,
  onDelete,
  onUndo,
}: {
  item: ProductDraft;
  errors: DraftErrors;
  open: boolean;
  status: "new" | "edited" | null;
  onToggle: () => void;
  onChange: (patch: Partial<ProductDraft>) => void;
  onDelete: () => void;
  onUndo: () => void;
}) {
  const id = `product-${item.slug.replace(":", "-")}`;
  const mrp = parseAmountInput(item.mrp);
  const price = parseAmountInput(item.price);
  const breakdown = mrp !== null && price !== null ? getPriceBreakdown({ mrp, price }) : null;
  const hasErrors = Object.keys(errors).length > 0;

  function input(field: DraftField, extra?: React.InputHTMLAttributes<HTMLInputElement>) {
    return (
      <input
        id={`${id}-${field}`}
        type="text"
        autoComplete="off"
        className="field-input"
        value={item[field]}
        aria-invalid={errors[field] ? "true" : undefined}
        onChange={(event) => onChange({ [field]: event.target.value })}
        {...extra}
      />
    );
  }

  function amount(field: "mrp" | "price") {
    return input(field, {
      inputMode: "numeric",
      onChange: (event) =>
        onChange({ [field]: event.target.value.replace(/\D/g, "").slice(0, MAX_PRICE_DIGITS) }),
    });
  }

  function area(field: DraftField, rows: number) {
    return (
      <textarea
        id={`${id}-${field}`}
        rows={rows}
        className="field-input"
        value={item[field]}
        aria-invalid={errors[field] ? "true" : undefined}
        onChange={(event) => onChange({ [field]: event.target.value })}
      />
    );
  }

  return (
    <li
      id={id}
      className={cn(
        "scroll-mt-28 overflow-hidden rounded-[1.4rem] border bg-card shadow-card",
        hasErrors && status ? "border-danger/50" : open ? "border-gold-400" : "border-line",
      )}
    >
      <button
        type="button"
        onClick={onToggle}
        aria-expanded={open}
        className="flex w-full items-center gap-3.5 px-3.5 py-3 text-left transition-colors hover:bg-ivory-50 sm:px-5"
      >
        <ImagePreview key={item.image} src={item.image.trim()} className="h-16 w-16" />
        <span className="min-w-0 flex-1">
          <span className="block font-display text-[0.95rem] font-bold leading-snug text-forest-900">
            {item.name || "New product"}
          </span>
          <span className="mt-0.5 block text-[0.76rem] text-ink-500">
            {item.code ? `Code ${item.code} · ` : ""}
            {categoryBySlug[item.category]?.name ?? "No category"}
          </span>
          <span className="mt-1 flex flex-wrap items-center gap-2 text-[0.8rem]">
            {breakdown ? (
              <>
                <strong className="text-forest-900">{breakdown.priceLabel}</strong>
                {breakdown.hasDiscount && (
                  <>
                    <s className="text-ink-400">{breakdown.mrpLabel}</s>
                    <span className="font-bold text-emerald-800">
                      {breakdown.discountPercent}% off
                    </span>
                  </>
                )}
              </>
            ) : (
              <span className="text-ink-400">No price yet</span>
            )}
            {status && (
              <span className="rounded-full border border-gold-500/60 bg-gold-100 px-2 py-0.5 text-[0.62rem] font-extrabold uppercase tracking-[0.1em] text-gold-700">
                {status === "new" ? "New" : "Edited"}
              </span>
            )}
            {hasErrors && status && (
              <span className="rounded-full bg-danger-soft px-2 py-0.5 text-[0.62rem] font-extrabold uppercase tracking-[0.1em] text-danger">
                Needs attention
              </span>
            )}
          </span>
        </span>
        <ChevronDown
          className={cn("h-5 w-5 shrink-0 text-ink-500 transition-transform", open && "rotate-180")}
          aria-hidden="true"
        />
      </button>

      {open && (
        <div className="grid gap-6 border-t border-line p-4 sm:p-6 lg:grid-cols-[minmax(0,1fr)_16rem]">
          <div className="grid min-w-0 content-start gap-4 sm:grid-cols-2">
            <Field id={`${id}-name`} label="Product name" required error={errors.name} className="sm:col-span-2">
              {input("name")}
            </Field>
            <Field id={`${id}-category`} label="Category" required error={errors.category}>
              <select
                id={`${id}-category`}
                className="field-input"
                value={item.category}
                onChange={(event) => onChange({ category: event.target.value })}
              >
                <option value="">Choose a category</option>
                {categories.map((category) => (
                  <option key={category.slug} value={category.slug}>
                    {category.name}
                  </option>
                ))}
              </select>
            </Field>
            <Field id={`${id}-type`} label="Product type" required error={errors.type}>
              {input("type", { list: "product-types", placeholder: "e.g. Mats" })}
            </Field>
            <Field id={`${id}-mrp`} label="Actual MRP (₹)" required error={errors.mrp}>
              {amount("mrp")}
            </Field>
            <Field id={`${id}-price`} label="LRK giving price (₹)" required error={errors.price}>
              {amount("price")}
            </Field>
            <Field
              id={`${id}-description`}
              label="Description"
              required
              error={errors.description}
              hint="State facts only. Avoid medical or cure claims."
              className="sm:col-span-2"
            >
              {area("description", 3)}
            </Field>
            <Field
              id={`${id}-image`}
              label="Image URL"
              required
              error={errors.image}
              hint="Paste the picture’s direct https:// address."
              className="sm:col-span-2"
            >
              {input("image", { inputMode: "url", placeholder: "https://…" })}
            </Field>
            <Field id={`${id}-imageAlt`} label="Image description" error={errors.imageAlt} hint="Left blank, the product name is used.">
              {input("imageAlt")}
            </Field>
            <Field id={`${id}-code`} label="Catalogue code" error={errors.code}>
              {input("code")}
            </Field>
            <Field id={`${id}-details`} label="Details" error={errors.details} hint="One per line, for example size or set contents.">
              {area("details", 3)}
            </Field>
            <Field id={`${id}-keywords`} label="Search words" error={errors.keywords} hint="Separate with commas.">
              {area("keywords", 3)}
            </Field>
            <label className="flex cursor-pointer items-center gap-2.5 text-[0.88rem] font-semibold text-ink-700 sm:col-span-2">
              <input
                type="checkbox"
                checked={item.featured}
                onChange={(event) => onChange({ featured: event.target.checked })}
                className="h-4 w-4 accent-emerald-800"
              />
              Show on the home page (featured)
            </label>
          </div>

          <aside className="order-first space-y-3 lg:order-none">
            <ImagePreview
              key={item.image}
              src={item.image.trim()}
              className="mx-auto aspect-square w-full max-w-44 lg:max-w-64"
            />
            <div className="rounded-2xl border border-line bg-ivory-50 px-4 py-3 text-center">
              <p className="text-[0.64rem] font-extrabold uppercase tracking-[0.16em] text-ink-500">
                Discount preview
              </p>
              {breakdown ? (
                <>
                  <p className="mt-1 font-display text-[1.3rem] font-extrabold text-forest-900">
                    {breakdown.priceLabel}
                  </p>
                  <p className="text-[0.82rem] text-ink-600">
                    {breakdown.hasDiscount
                      ? `MRP ${breakdown.mrpLabel} · ${breakdown.discountPercent}% off · Save ${breakdown.discountAmountLabel}`
                      : "No discount"}
                  </p>
                </>
              ) : (
                <p className="mt-1 text-[0.82rem] text-ink-500">Enter a valid MRP and price</p>
              )}
            </div>
            <div className="flex flex-wrap justify-center gap-2">
              {status === "edited" && (
                <button type="button" onClick={onUndo} className="btn btn-outline-dark btn-sm">
                  <RotateCcw className="h-4 w-4" aria-hidden="true" />
                  Undo edits
                </button>
              )}
              <button
                type="button"
                onClick={onDelete}
                className="btn btn-sm border border-danger/40 text-danger hover:bg-danger-soft"
              >
                <Trash2 className="h-4 w-4" aria-hidden="true" />
                Delete product
              </button>
            </div>
          </aside>
        </div>
      )}
    </li>
  );
}

export function AdminCatalogueEditor() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);

  const [session, setSession] = useState<EditorSession | null>(null);
  const [busy, setBusy] = useState<Busy>(null);
  const [connectError, setConnectError] = useState<string | null>(null);
  const [actionError, setActionError] = useState<string | null>(null);
  const [published, setPublished] = useState(false);

  const [query, setQuery] = useState("");
  const [categoryFilter, setCategoryFilter] = useState("all");
  const [open, setOpen] = useState<ReadonlySet<string>>(new Set());
  const [newCount, setNewCount] = useState(0);

  const items = session?.items ?? [];
  const baselineBySlug = new Map(session?.baseline.map((item) => [item.slug, item]));
  const errorsBySlug = new Map(
    items.map((item) => [item.slug, validateDraft(item, categorySlugs, session!.samplePricing)]),
  );
  const statusOf = (item: ProductDraft) => {
    const base = baselineBySlug.get(item.slug);
    if (!base) return "new" as const;
    return sameDraft(base, item) ? null : ("edited" as const);
  };
  const added = items.filter((item) => statusOf(item) === "new").length;
  const edited = items.filter((item) => statusOf(item) === "edited").length;
  const deleted = session
    ? session.baseline.filter((base) => !items.some((item) => item.slug === base.slug)).length
    : 0;
  const modeChanged = session ? session.samplePricing !== session.baseSample : false;
  const dirty = added + edited + deleted > 0 || modeChanged;
  const invalid = items.filter((item) => Object.keys(errorsBySlug.get(item.slug)!).length > 0);

  const needle = query.trim().toLowerCase();
  const visible = items.filter(
    (item) =>
      // A product still being added stays on screen whatever the filters are.
      item.slug.startsWith(NEW_PREFIX) ||
      ((categoryFilter === "all" || item.category === categoryFilter) &&
        `${item.name} ${item.code} ${item.type}`.toLowerCase().includes(needle)),
  );
  const productTypes = [...new Set(items.map((item) => item.type).filter(Boolean))].sort();

  // Stay signed in after a page reload.
  useEffect(() => {
    callApi<CatalogueResponse>("/api/admin/pricing/")
      .then((result) => setSession(toSession(result)))
      .catch(() => {});
  }, []);

  useEffect(() => {
    if (!dirty) return;
    const handleBeforeUnload = (event: BeforeUnloadEvent) => {
      event.preventDefault();
      event.returnValue = "";
    };
    window.addEventListener("beforeunload", handleBeforeUnload);
    return () => window.removeEventListener("beforeunload", handleBeforeUnload);
  }, [dirty]);

  function change(next: Partial<EditorSession>) {
    setSession((current) => current && { ...current, ...next });
    setPublished(false);
    setActionError(null);
  }

  function toggle(slug: string) {
    setOpen((current) => {
      const next = new Set(current);
      if (!next.delete(slug)) next.add(slug);
      return next;
    });
  }

  function reveal(slug: string) {
    setOpen((current) => new Set(current).add(slug));
    requestAnimationFrame(() =>
      document.getElementById(`product-${slug.replace(":", "-")}`)?.scrollIntoView({
        behavior: "smooth",
        block: "start",
      }),
    );
  }

  function addProduct() {
    const slug = `${NEW_PREFIX}${newCount + 1}`;
    setNewCount(newCount + 1);
    const category = categoryFilter === "all" ? "" : categoryFilter;
    change({ items: [emptyDraft(slug, category), ...items] });
    reveal(slug);
  }

  function updateProduct(slug: string, patch: Partial<ProductDraft>) {
    change({ items: items.map((item) => (item.slug === slug ? { ...item, ...patch } : item)) });
  }

  function deleteProduct(target: ProductDraft) {
    const name = target.name || "this new product";
    if (!window.confirm(`Delete ${name}? It leaves the website when you publish.`)) return;
    change({ items: items.filter((item) => item.slug !== target.slug) });
  }

  function handleError(error: unknown) {
    if (error instanceof ApiError && error.status === 401) {
      setSession(null);
      setConnectError("Your sign-in expired. Please sign in again.");
    } else {
      setActionError(describeError(error));
    }
  }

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
      setSession(toSession(await callApi<CatalogueResponse>("/api/admin/pricing/")));
      setPassword("");
      setActionError(null);
      setPublished(false);
    } catch (error) {
      setConnectError(describeError(error));
    } finally {
      setBusy(null);
    }
  }

  async function handleReload() {
    if (busy) return;
    if (dirty && !window.confirm("Discard your unpublished changes and reload?")) return;
    setBusy("reload");
    setActionError(null);
    setPublished(false);
    try {
      setSession(toSession(await callApi<CatalogueResponse>("/api/admin/pricing/")));
    } catch (error) {
      handleError(error);
    } finally {
      setBusy(null);
    }
  }

  async function handlePublish() {
    if (!session || busy) return;
    if (invalid.length > 0) {
      setQuery("");
      setCategoryFilter("all");
      reveal(invalid[0].slug);
      setActionError(
        `${invalid[0].name || "New product"}: ${Object.values(errorsBySlug.get(invalid[0].slug)!)[0]}`,
      );
      return;
    }
    setBusy("publish");
    setActionError(null);
    try {
      const result = await callApi<CatalogueResponse>("/api/admin/pricing/", "PUT", {
        sha: session.sha,
        samplePricing: session.samplePricing,
        products: session.items,
      });
      setSession(toSession(result));
      setOpen(new Set());
      setPublished(true);
    } catch (error) {
      handleError(error);
    } finally {
      setBusy(null);
    }
  }

  function handleSignOut() {
    if (busy) return;
    if (dirty && !window.confirm("Sign out and discard your unpublished changes?")) return;
    void callApi("/api/admin/login/", "DELETE").catch(() => {});
    setSession(null);
    setPassword("");
    setShowPassword(false);
    setActionError(null);
    setConnectError(null);
    setPublished(false);
  }

  if (!session) {
    return (
      <section className="bg-paper py-14 sm:py-20">
        <div className="container-lrk">
          <div className="card-surface mx-auto max-w-md p-6 sm:p-8">
            <p className="eyebrow eyebrow-plain text-[0.64rem]">Private owner area</p>
            <h1 className="mt-2 font-display text-[1.6rem] font-bold tracking-[-0.025em] text-forest-900">
              Manage products and prices
            </h1>
            <form onSubmit={handleConnect} noValidate className="mt-6 space-y-5">
              <Field id="admin-email" label="Email" required>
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
                />
              </Field>
              <Field id="admin-password" label="Password" required>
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
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((value) => !value)}
                    aria-pressed={showPassword}
                    className="absolute right-2 top-1/2 inline-flex min-h-9 -translate-y-1/2 items-center rounded-full px-3 font-display text-[0.74rem] font-bold text-emerald-800 transition-colors hover:bg-sage-50"
                  >
                    {showPassword ? "Hide" : "Show"}
                  </button>
                </div>
              </Field>
              {connectError && <Alert>{connectError}</Alert>}
              <button type="submit" className="btn btn-primary w-full" disabled={busy === "connect"}>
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
      </section>
    );
  }

  const summary = [
    added && `${added} new`,
    edited && `${edited} edited`,
    deleted && `${deleted} deleted`,
    modeChanged && "preview mode changed",
  ]
    .filter(Boolean)
    .join(" · ");

  return (
    <section className="bg-paper pb-8 pt-8 sm:pt-10">
      <div className="container-lrk">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
          <div>
            <p className="eyebrow eyebrow-plain text-[0.64rem]">Private owner area</p>
            <h1 className="mt-1.5 font-display text-[1.8rem] font-bold tracking-[-0.03em] text-forest-900">
              Products &amp; prices
            </h1>
            <p className="mt-1 text-[0.86rem] text-ink-600">
              {items.length} products. Changes go live only when you publish.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2.5">
            <button type="button" onClick={addProduct} className="btn btn-primary">
              <Plus className="h-4 w-4" aria-hidden="true" />
              Add new product
            </button>
            <button type="button" onClick={handleReload} disabled={busy !== null} className="btn btn-outline-dark btn-sm">
              <RotateCcw className={cn("h-4 w-4", busy === "reload" && "animate-spin")} aria-hidden="true" />
              Reload
            </button>
            <button type="button" onClick={handleSignOut} disabled={busy !== null} className="btn btn-outline-dark btn-sm">
              <LogOut className="h-4 w-4" aria-hidden="true" />
              Sign out
            </button>
          </div>
        </div>

        <label className="mt-5 flex cursor-pointer items-start gap-3 rounded-2xl border border-gold-400/60 bg-gold-100/40 px-4 py-3.5">
          <input
            type="checkbox"
            checked={session.samplePricing}
            onChange={(event) => change({ samplePricing: event.target.checked })}
            className="mt-1 h-4 w-4 accent-emerald-800"
          />
          <span className="text-[0.86rem] leading-relaxed text-ink-700">
            <strong className="block text-forest-900">
              Preview mode (sample prices) is {session.samplePricing ? "ON" : "OFF"}
            </strong>
            {session.samplePricing
              ? "The website marks every price as a sample. Turn this off once all prices are real."
              : "Prices are shown to customers and search engines as final."}
          </span>
        </label>

        <div className="mt-4 grid gap-3 sm:grid-cols-[minmax(0,1fr)_minmax(0,16rem)_auto]">
          <div className="relative">
            <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-400" aria-hidden="true" />
            <input
              type="search"
              aria-label="Search products"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="Search name, code or type"
              className="field-input pl-10"
            />
          </div>
          <select
            aria-label="Filter by category"
            value={categoryFilter}
            onChange={(event) => setCategoryFilter(event.target.value)}
            className="field-input"
          >
            <option value="all">All categories</option>
            {categories.map((category) => (
              <option key={category.slug} value={category.slug}>
                {category.name}
              </option>
            ))}
          </select>
          <button type="button" onClick={() => setOpen(new Set())} disabled={open.size === 0} className="btn btn-outline-dark btn-sm">
            Collapse all
          </button>
        </div>

        <datalist id="product-types">
          {productTypes.map((type) => (
            <option key={type} value={type} />
          ))}
        </datalist>

        <ul className="mt-4 space-y-3">
          {visible.map((item) => (
            <ProductPanel
              key={item.slug}
              item={item}
              errors={errorsBySlug.get(item.slug)!}
              open={open.has(item.slug)}
              status={statusOf(item)}
              onToggle={() => toggle(item.slug)}
              onChange={(patch) => updateProduct(item.slug, patch)}
              onDelete={() => deleteProduct(item)}
              onUndo={() => updateProduct(item.slug, baselineBySlug.get(item.slug)!)}
            />
          ))}
        </ul>
        {visible.length === 0 && (
          <p className="py-12 text-center text-[0.9rem] text-ink-600">No products match.</p>
        )}

        {(dirty || published || actionError) && (
          <div className="sticky bottom-3 z-30 mt-5 space-y-3 rounded-[1.4rem] border border-gold-400 bg-card p-4 shadow-card">
            {actionError && <Alert>{actionError}</Alert>}
            {published && (
              <p role="status" className="flex items-center gap-2 text-[0.88rem] font-semibold text-forest-900">
                <CheckCircle2 className="h-5 w-5 shrink-0 text-success" aria-hidden="true" />
                Published. The website updates in about 1–3 minutes.
              </p>
            )}
            {dirty && (
              <div className="flex flex-wrap items-center justify-between gap-3">
                <p className="text-[0.88rem] text-ink-700">
                  <strong className="text-forest-900">Not published yet:</strong> {summary}
                  {invalid.length > 0 && (
                    <span className="block text-danger">
                      {invalid.length} {invalid.length === 1 ? "product needs" : "products need"} attention
                    </span>
                  )}
                </p>
                <div className="flex flex-wrap gap-2.5">
                  <button
                    type="button"
                    disabled={busy !== null}
                    onClick={() => {
                      if (window.confirm("Discard all unpublished changes?")) {
                        change({ items: session.baseline, samplePricing: session.baseSample });
                      }
                    }}
                    className="btn btn-outline-dark btn-sm"
                  >
                    Discard
                  </button>
                  <button type="button" onClick={handlePublish} disabled={busy !== null} className="btn btn-primary">
                    {busy === "publish" ? (
                      <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                    ) : (
                      <Send className="h-4 w-4" aria-hidden="true" />
                    )}
                    {busy === "publish" ? "Publishing…" : "Publish to website"}
                  </button>
                </div>
              </div>
            )}
          </div>
        )}
      </div>
    </section>
  );
}
