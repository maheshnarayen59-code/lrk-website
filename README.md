# LRK Acupressure Healthcare Systems — Website

Catalogue-first website for **LRK Acupressure Healthcare Systems**, a wholesaler, distributor and retailer of acupressure, Sujok, magnetic therapy, acupuncture, electrotherapy, physiotherapy, cupping, massage and wellness products at Ramkoti X Road, King Koti, Hyderabad.

Built with **Next.js 16 (App Router)**, **React 19**, **TypeScript** and **Tailwind CSS v4**, and exported as a **fully static site** (`out/`) that can be hosted on any static host or CDN. No server runtime is required.

> **Repository contents (December 2026):** this repository holds both the earlier Next.js reference site (root: `src/`, `public/`, `content/`, `scripts/`) and the **WordPress delivery** of the website in `wordpress/` — the `lrk-acupressure/` theme source, the upload-ready `lrk-acupressure.zip` and the install/editing guide `wordpress/README.md`. The Next.js app is kept as the design/content reference; the WordPress theme is what runs on the live Hostinger site (`https://acupressurelrkhealthcare.in/`).

> **Current launch status — catalogue with sample pricing preview and enquiry launch only.**
> Every product currently displays an **Actual MRP**, an **LRK giving price** and — where the giving price is below MRP — the **discount % and amount saved**. **The figures currently in `content/pricing.json` are placeholder "sample prices"** supplied so the price layout can be previewed; replace them with the owner's approved MRP and giving prices and set `samplePricing` to `false` before launch (see [Prices](#prices--contentpricingjson) and [Owner price editor](#owner-price-editor-admin)). While `samplePricing` is `true` the site shows a "Preview pricing" bar and "Sample price" markers, and keeps sample prices out of search metadata and Product JSON-LD offers. After deployment the owner can update prices from the browser at `/admin/`; publishing there commits the price file to the repository and the host rebuilds the site. Online checkout and payments are intentionally not implemented. Forms validate the visitor's details and either POST to a configured endpoint or prepare a pre-filled WhatsApp message that the visitor reviews and sends themselves. No cart, no checkout, no payment collection and no Cash on Delivery are offered anywhere on the site.

---

## Quick start

Requirements: **Node.js 20.9 or newer** (developed and tested on Node 22) and npm.

```bash
npm install
npm run dev        # http://localhost:3000
```

| Command | What it does |
| --- | --- |
| `npm run dev` | Local development server with hot reload. |
| `npm run build` | Production static export into `out/` (96 statically generated routes). |
| `npm run preview` | Serves the built `out/` folder at <http://localhost:3000>. Pass a port with `node scripts/serve-export.mjs 4173` or `PORT=4173 npm run preview`. |
| `npm run lint` | ESLint (Next.js + React Hooks rules). |
| `npm run typecheck` | `tsc --noEmit`. |
| `npm test` | Vitest unit and data-integrity tests (runs once). |
| `npm run test:watch` | Vitest in watch mode. |
| `npm run assets` | **Optional.** Regenerates `public/images/**` from the owner's source catalogue PDF and photos using `scripts/prepare-assets.py` (see [Assets](#assets)). Not needed for a normal build. |

Copy `.env.example` to `.env.local` if you need to override any defaults (see [Configuration](#configuration)).

---

## Routes

Every page is pre-rendered to static HTML with its own title, description, canonical URL, Open Graph/Twitter tags and JSON-LD.

| Route | Purpose |
| --- | --- |
| `/` | Home: editorial hero built from real LRK catalogue photography, shop-by-category grid (15 categories), featured products, three buying paths (single piece, wholesale, professionals), how ordering works, store visit, FAQs. |
| `/catalogue/` | Interactive catalogue explorer: search by name/code/keyword/type/category, filter by category and product type, sort (featured, name A–Z/Z–A, category, catalogue code). Filter state syncs to the URL (`?q=&category=&type=&sort=`), so views are shareable and work with the header search and category links. Every listing shows the giving price, struck-through MRP, discount and amount saved, with a sample-price marker while `SAMPLE_PRICING` is true. |
| `/products/` | Text/image directory of every product grouped by category (useful for crawling and quick scanning). |
| `/products/<slug>/` | 62 product detail pages: real catalogue photo with `% off` badge, catalogue code, category, type, factual description, **price panel** (LRK giving price, struck-through MRP, `% off` and "You save ₹… on this product", or "Price on Request" if no valid price exists), WhatsApp/call CTAs, product enquiry form, related products. JSON-LD `Product` carries an INR `Offer` with the giving price only when final prices are live (`samplePricing: false`) and a valid price exists; brand and availability are never emitted. |
| `/categories/<slug>/` | 15 category pages listing that category's products with full pricing and a "From ₹…" summary based on the lowest giving price in the range. `orthopaedic-surgical-supports` and `beauty-instruments` have no individually listed products yet: they show the neutral placeholder ("Product image to be added"), a **Range on enquiry** panel (no prices) and a category WhatsApp/email enquiry. |
| `/about/` | Who LRK is (wholesaler, distributor and retailer — explicitly **not a manufacturer**), what the store offers, the "facts at a glance" panel and store photo. |
| `/wholesale/` | Wholesale & professional buyers page: who LRK supplies, what to send, how pricing confirmation works, wholesale FAQs and the wholesale enquiry form. |
| `/contact/` | Contact details (WhatsApp, both phones, email, Instagram, store address and hours), online-order notice, Hyderabad delivery-zone checker, contact enquiry form (supports `?subject=&message=` pre-fill), click-and-collect/store-visit guidance. |
| `/privacy-policy/`, `/terms-and-conditions/`, `/shipping-policy/`, `/returns-refunds/`, `/disclaimer/` | Policy pages held as **pending owner approval**. Each displays "Policy information will be updated before online checkout.", is marked `noindex, follow`, and is excluded from `sitemap.xml`. |
| `/404` + `404.html` | Custom "not found" page (`noindex`). |
| `/admin/` | **Private owner price editor** (`noindex, nofollow`, blocked in `robots.txt`, not linked in the site menu or sitemap). Loads `content/pricing.json` from the owner's GitHub repository, validates every row, and publishes changes as a Git commit so the host rebuilds. See [Owner price editor](#owner-price-editor-admin). |
| `/sitemap.xml`, `/robots.txt` | Generated at build time. Sitemap contains the 83 indexable URLs (6 main pages + 15 categories + 62 products); `/admin/` is excluded and disallowed. |

### Visitor flows worth knowing

- **Search** — the header search button or `Ctrl/⌘ + K` opens a catalogue search dialog with live results (products and categories), keyboard navigation and a "See all results" link into `/catalogue/?q=…`. Product results show the giving price, struck-through MRP, discount % and a `sample` marker while `SAMPLE_PRICING` is true; the empty-query view carries a sample-aware pricing note. Accessible dialog labelling, focus trap, Escape to close and focus return are implemented.
- **WhatsApp links** — every WhatsApp link opens `https://wa.me/919032519502` with a pre-filled, URL-encoded message (general, product, category, wholesale, Hyderabad online order or store directions). The visitor presses Send in WhatsApp; the site never sends on its own. The secondary number `+91 93963 59701` is available for calls/WhatsApp from the contact and footer areas.
- **Enquiry forms** (`EnquiryForm`, `WholesaleForm`) — client-side validation, a honeypot field and a minimum fill-time spam guard (> 1.8 s). Without a backend they show an explicit hand-off panel: *"Your message is ready — it has not been sent yet."* with the prepared message, an "Open WhatsApp with this message" link, copy-to-clipboard, an email fallback and "Edit my details". Nothing is ever reported as sent unless a configured endpoint returns a successful response.
- **Hyderabad delivery-zone checker** (contact page) — calls `checkDeliveryZone`, which **fails closed**. Online ordering is disabled (`onlineOrderingEnabled: false`) and no PIN codes are approved (`approvedPincodes: []`), so even `500001` returns the honest "online orders within Hyderabad city only … automated PIN verification is not live yet" message with a WhatsApp confirmation link. Malformed PIN codes are rejected.
- **Pricing display** — product cards, search results, category cards ("From ₹…", lowest giving price in the range), product price panels and homepage/featured cards all read from `content/pricing.json` via `src/data/prices.ts`. Each product shows the **LRK giving price** as the main figure, the **Actual MRP** struck through, the rounded **discount %** and the **amount saved** (Indian digit grouping, e.g. `₹13,499`). A missing, invalid or above-MRP price falls back to "Price on Request"; a giving price equal to MRP shows no discount badge. Prices are never editable in product records.
- **Sample-pricing safeguards** (`samplePricing` in `content/pricing.json`, currently `true`) — every figure in the price file is a placeholder. While the flag is `true`: a gold "Preview pricing" bar is rendered under the header on every page, every product card, product price panel and search result carries a "Sample price"/"sample" marker, sample-aware explanatory copy replaces any claim of final prices, and `generateMetadata` plus `productJsonLd` omit prices and offers so placeholder figures cannot reach search results or structured data. Setting `samplePricing` to `false` (at `/admin/` or in the file) after replacing the figures removes the bar and markers and lets final prices flow into metadata and JSON-LD `Offer`s automatically on the next build.
- **No fabricated commerce** — no stock quantities, ratings, reviews, certifications, treatment claims, "years of experience", manufacturer claims, cart, checkout or COD. Product records cannot hold price, stock, rating or review fields (enforced by tests); pricing lives separately in `content/pricing.json` and is explicitly marked as sample until the owner supplies real figures.

---

## Project structure

```text
src/
  app/                         App Router pages, metadata routes and styles
    layout.tsx                 Fonts, header/footer shell, default metadata + Organization/Store JSON-LD
    page.tsx                   Home
    catalogue/page.tsx         Catalogue explorer
    products/page.tsx          Product directory
    products/[slug]/page.tsx   Product detail (SSG, generateStaticParams, dynamicParams = false)
    categories/[slug]/page.tsx Category pages (SSG)
    about/page.tsx
    wholesale/page.tsx
    contact/page.tsx
    admin/page.tsx             Private owner price editor (noindex, client-side GitHub API)
    [slug]/page.tsx            Policy pages (5 pending, noindex)
    not-found.tsx, robots.ts, sitemap.ts
    globals.css                Tailwind v4 theme tokens + component classes
  components/                  Header, SearchDialog, CatalogueExplorer, ProductCard, CategoryCard,
                               PricingPreviewBar, EnquiryForm, ContactEnquiryForm, WholesaleForm,
                               WhatsAppHandoff, DeliveryZoneChecker, AdminPriceEditor, PolicyPendingNotice,
                               Footer, UI helpers…
  config/
    business-internal.ts       PRIVATE business/tax config — not imported by any public page
    pricing.ts                 SAMPLE_PRICING flag read from content/pricing.json
    service-area.ts            Fail-closed delivery-zone logic + messages
  data/
    site.ts                    Contacts, address, hours, nav, Instagram, policy links
    products.ts                62 catalogue products + lookup helpers (no price fields)
    prices.ts                  Loads content/pricing.json (priceList + getProductPrice)
    categories.ts              15 categories (covers, subgroups, range-on-enquiry lists)
    faqs.ts                    Home and wholesale FAQs
    policies.ts                5 pending policies + pending notice text
  lib/
    admin-pricing.ts           Price-file parsing, validation, serialisation and commit messages
    github-contents.ts         Minimal GitHub Contents API client for /admin/
    catalogue.ts               Pure search / filter / sort / grouping logic
    pricing.ts                 INR formatting, price validation, MRP/price/discount breakdown
    validation.ts              Field validation, spam heuristics, message builders
    whatsapp.ts                wa.me / tel / mailto link builders and message templates
    jsonld.ts                  Organization, Store, Product (+ conditional Offer), Breadcrumb, FAQ, ItemList, WebPage builders
    seo.ts                     Shared metadata builder (canonical, OG, Twitter, noindex)
    utils.ts                   cn(), absolute URL helper
  app/**/*.test.ts, src/**/*.test.ts   Vitest suites
content/
  pricing.json                 Owner-editable price list (samplePricing flag + 62 MRP/giving prices)
scripts/
  prepare-assets.py            Optional asset pipeline (catalogue PDF/photos → WebP/PNG/ICO)
  serve-export.mjs             Zero-dependency static preview server for out/
public/images/
  products/ (62 WebP)  categories/ (13 WebP + placeholder.svg)  brand/ (3)  store/ (1)  social/ (1)
legacy-static/                 Earlier static prototype, kept for reference and excluded from build/lint/tests
```

Design tokens live in `src/app/globals.css` (`@theme`): Deep Emerald/Forest green (`forest-*`, `emerald-*`), Champagne Gold (`gold-*`), Warm Ivory (`ivory-*`), sage and ink neutrals. Fonts are self-hosted through `@fontsource-variable` packages (Manrope for UI/display, Inter for body, Cormorant Garamond for serif accents) — no Google Fonts requests at runtime.

---

## Editing content

Most content is typed data in `src/data/`; product prices live in `content/pricing.json` so the owner can edit them from the browser at `/admin/` after deployment.

### Products — `src/data/products.ts`

```ts
{
  slug: "acupressure-mat-i-super-copper",   // URL: /products/<slug>/
  name: "Acupressure Mat I – Super with Copper",
  code: "111",                              // catalogue reference (optional)
  category: "acupressure-instruments",      // must match a category slug
  type: "Mats",                             // product-type filter value
  image: "/images/products/acupressure-mat-i-super-copper.webp",
  imageAlt: "Red acupressure mat with yellow pyramid centre, LRK catalogue model 111",
  description: "…",                         // neutral, factual
  details: ["Catalogue model: 111", …],     // optional verified facts
  featured: true,                           // optional: show on home page
  keywords: ["…"],                          // optional search synonyms
}
```

To add a product: add its record, add a matching entry in `content/pricing.json`, save its photo as `public/images/products/<slug>.webp` (4:3, 840×630 recommended), and run `npm test` — the data-integrity test verifies unique slugs/codes, valid category references, that every referenced image exists and that every product has a valid price entry. The hero mosaic (`heroProductSlugs`, `heroTileCaptions`) and home "featured" set are defined in the same file. **Do not add price, stock, rating or review fields to product records**; pricing lives in `content/pricing.json` (enforced by tests).

### Prices — `content/pricing.json`

`content/pricing.json` is the single source of truth for prices. `src/data/prices.ts` loads it (`priceList`, `getProductPrice`) and `src/config/pricing.ts` reads its `samplePricing` flag, so no component needs to change for routine price updates:

```json
{
  "samplePricing": true,
  "prices": {
    "acupressure-mat-i-super-copper": { "mrp": 3499, "price": 2499 },
    "acupressure-mat-iii-general": { "mrp": 2999, "price": 1999 }
  }
}
```

- `mrp` — **Actual MRP** in whole rupees (plain number, no currency symbol or commas).
- `price` — **LRK giving price** in whole rupees. Keep `price < mrp` to show the discount (`mrp - price` is shown as "You save …", with the rounded `% off`); set `price` equal to `mrp` to show the product without a discount. A missing, non-positive, non-finite or above-MRP price falls back to "Price on Request".
- Every catalogue product needs an entry; extra keys that do not match a product are reported as errors by the tests and by `/admin/`.
- Formatting/validation helpers live in `src/lib/pricing.ts` (`formatINR`, `isValidPrice`, `getPriceBreakdown`); `getProductPrice(slug)` in `src/data/prices.ts` is the only accessor used by pages.

**Two ways to edit prices:**

1. **In the browser after deployment (recommended for the owner)** — open `/admin/`, connect to the GitHub repository once, edit MRP / giving price / preview mode, then **Publish to website**. See [Owner price editor](#owner-price-editor-admin).
2. **In the repository** — edit `content/pricing.json` directly on GitHub or locally, then rebuild/redeploy.

**Current sample data.** All 62 entries are placeholders created to build and preview the layout (every sample entry is discounted). `"samplePricing": true` keeps them clearly marked as samples and out of metadata/JSON-LD; do not treat these figures as real LRK prices.

**To publish final prices:**

1. Replace every `{ mrp, price }` in `content/pricing.json` with the owner-approved actual MRP and giving price (all 62 products need an entry).
2. Set `"samplePricing": false` in the same file (or switch preview mode off at `/admin/`).
3. Run `npm test` (validates coverage and `price <= mrp`) and `npm run build` — or simply publish at `/admin/` and let the host rebuild.
4. Check a product page and `/catalogue/`: the preview bar and "Sample price" markers are gone, and the product page source now contains the price in `<meta name="description">` and in the Product JSON-LD as an INR `Offer` (URL, price, `priceCurrency: "INR"`, seller organization — no availability, brand or fake rating).

While `samplePricing` is `true`, `npm test` requires every entry to be discounted (`price < mrp`) so the whole discount layout stays previewed; once it is `false`, entries may be discounted or at MRP.

### Owner price editor (`/admin/`)

`/admin/` is a private, static page for the owner to maintain prices without editing code. It talks directly to the GitHub Contents API from the browser and commits **only** `content/pricing.json`. The host then rebuilds the site from that commit.

**What it can change**

- **Actual MRP** and **LRK giving price** for every product, with an instant discount % / amount-saved preview.
- **Preview mode** (`samplePricing`): on = prices are marked as samples and kept out of metadata/JSON-LD; off = prices are treated as final and published to metadata and Product offers.
- Search/filter by product, code, type or category; "changed only" view; per-row reset; discard-all; conflict-safe publishing (if the file changed on GitHub after loading, the editor asks you to reload instead of overwriting).

It does **not** edit product names, photos, descriptions, categories, policies or page text — those still live in `src/` and require a code change. It also does not create products or change slugs.

**One-time setup**

1. **Put the site in a GitHub repository** and deploy it from that repository (Netlify, Cloudflare Pages, Vercel, GitHub Pages with a build action, etc.). The host must run `npm run build` on each push to the production branch, so the commit made by `/admin/` triggers a rebuild. `out/` is generated and should not be committed.
2. **Create a fine-grained GitHub token** (GitHub → Settings → Developer settings → Personal access tokens → Fine-grained tokens → *Generate new token*):
   - **Repository access:** only this website repository.
   - **Permissions:** Repository permissions → **Contents: Read and write** (nothing else is needed).
   - Set a sensible expiry and calendar reminder to rotate it.
3. **Open `https://your-domain/admin/`**, enter `owner/repo`, the production branch (usually `main`) and paste the token, then choose **Load price list**.
4. Edit prices, review the highlighted changes, and press **Publish to website**. The editor commits `content/pricing.json` with a message such as `LRK admin: 3 prices updated`; the host rebuilds and the live site updates in roughly 1–3 minutes.
5. The repository and branch are remembered in that browser; the token is kept in **session storage only** and is cleared when the browser session ends or you press **Sign out**. Revoke the token on GitHub if a device is lost.

**Security notes**

- The page is `noindex, nofollow`, disallowed in `robots.txt`, absent from the sitemap and not linked anywhere in the public site. It is still a public URL — the token is what protects it, so never share the token and use a dedicated fine-grained token limited to this repository's **Contents** permission.
- The token is sent only to `api.github.com` and never embedded in the site, the repository, analytics or any other request. All changes are ordinary Git commits, so every price edit is attributable and reversible in GitHub history.
- Serve the site over HTTPS. If the token is exposed, revoke it immediately and create a new one.
- There is no password or user database on the site itself. GitHub is the identity and permission layer.

### Categories — `src/data/categories.ts`

Add or edit categories here. A category with no listed products must use `image: "/images/categories/placeholder.svg"`, `coverProduct: null` and a non-empty `rangeOnEnquiry` list (that is how Orthopaedic & Surgical Supports and Beauty Instruments are configured). After adding products, run `npm test` to confirm the cover-product/category consistency checks pass.

### Site details — `src/data/site.ts`

Phones, WhatsApp numbers, email, store address (PIN `500001`), hours display (`9:00 AM – 9:30 PM`), `hours.daysConfirmed: false`, Instagram URL, directions link, navigation and policy links. Operating days are deliberately not claimed; copy says "call to confirm operating days".

### Policies — `src/data/policies.ts`

The five policies are pending owner approval (`approved: false`). Each policy page renders the pending notice and the page is `noindex` and omitted from the sitemap. Once the owner approves final wording, update the policy copy and set `approved: true`; the page then becomes indexable and is added to the sitemap automatically. Never publish guessed return/refund/warranty or shipping terms before approval.

### FAQs — `src/data/faqs.ts`

Factual FAQ entries for the home page (`homeFaqs`) and wholesale page (`wholesaleFaqs`). They drive the accordions and FAQPage JSON-LD.

---

## Configuration

Copy `.env.example` to `.env.local` and adjust as needed. `NEXT_PUBLIC_*` values are inlined at build time, so **rebuild after changing them**.

| Variable | Default | Purpose |
| --- | --- | --- |
| `NEXT_PUBLIC_SITE_URL` | `https://lrkacupressurehealthcare.in` | Canonical origin used for metadata, canonical links, Open Graph URLs, JSON-LD, sitemap and robots. |
| `NEXT_PUBLIC_ENQUIRY_ENDPOINT` | *(empty)* | Optional HTTPS endpoint for enquiry forms. Leave empty to use the labelled WhatsApp hand-off. |
| `LRK_GSTIN`, `LRK_GST_ASSOCIATED_NAME`, `LRK_LEGAL_NAME`, `LRK_LEGAL_STRUCTURE`, `LRK_PAYMENT_GATEWAY_ENABLED`, `LRK_COD_AVAILABLE` | private defaults in `src/config/business-internal.ts` | **Internal only.** Not read by any public page or client component and not inlined into the static output. Used by tests/private config only. |

### Pricing preview flag — `samplePricing` in `content/pricing.json`

`SAMPLE_PRICING` is read at build time from the `samplePricing` field in `content/pricing.json` (it is not an environment variable). Change it at `/admin/` or in the file, then rebuild/redeploy:

| Value | Effect |
| --- | --- |
| `true` (current) | Figures in `content/pricing.json` are placeholders. A "Preview pricing" bar appears under the header on every page, product cards/search results/product price panels show a "Sample price" marker, and prices/offers are omitted from page metadata and Product JSON-LD. |
| `false` | Final prices. The preview bar and sample markers disappear; product metadata includes `MRP …, LRK price … (…% off)` and Product JSON-LD includes an INR `Offer` with the giving price (when the price entry is valid). |

Rebuild (`npm run build`) after changing the flag or any price — or publish at `/admin/` and let the host rebuild. The layout components themselves are flag-agnostic and need no edits.

### Enquiry endpoint contract (optional)

If `NEXT_PUBLIC_ENQUIRY_ENDPOINT` is set, forms `POST` JSON with `Content-Type: application/json` and show "sent" only when the response is `ok`; otherwise they show an error with WhatsApp/email alternatives. Nothing is ever left in a false-success state.

- **Enquiry form** (contact + product pages): `{ formType: "enquiry" | "product-enquiry", name, phone, email, subject, subjectLabel, product, message, page, submittedAt }`
- **Wholesale form**: `{ formType: "wholesale-enquiry", name, businessName, buyerType, phone, email, city, state, products, message, page, submittedAt }`

The endpoint must allow CORS from the site origin. Note that the static site cannot enforce server-side rate limiting or spam filtering; do that at the endpoint.

### Internal business configuration — keep private

`src/config/business-internal.ts` reads the supplied GSTIN and associated name from private environment variables (`LRK_GSTIN`, `LRK_GST_ASSOCIATED_NAME` in `.env.local`, which is git-ignored — never commit them), alongside unapproved defaults (`gstPublicDisclosureApproved: false`, `checkoutEnabled: false`, `codAvailable: false`, `returnsPolicyApproved: false`). These values must **not** appear in public pages, client bundles, metadata, policy copy or the repository until the owner confirms the legal details and approves disclosure. A unit test scans `src/` for leaks when those variables are set, and the built `out/` should also be checked before publishing (see below). GSTIN and the associated person's name are not a confirmed public disclosure or proof of legal entity structure.

---

## Assets

`public/images/` contains only real LRK catalogue imagery and assets prepared from owner-supplied material:

- `products/` — 62 product WebP images (840×630, real catalogue photos/crops)
- `categories/` — 13 category cover WebP images + `placeholder.svg`
- `brand/` — logo mark, 256px mark, full logo lock-up
- `store/` — storefront photo
- `social/` — 1200×630 Open Graph image
- `src/app/favicon.ico`, `icon.png`, `apple-icon.png`

Two categories currently have no individual product listings or photos (**Orthopaedic & Surgical Supports**, **Beauty Instruments**). They use the neutral placeholder labelled "Product image to be added" with an aria-label noting photography is to be added, and are presented as "Range on enquiry".

`scripts/prepare-assets.py` is the reproducible pipeline that produced these files from the source catalogue PDF and owner-supplied photos. It is **not part of the build**. To re-run it you need Python 3 with `PyMuPDF` and `Pillow`, and the source files (default `E:\My Downloads\Downloads`, override with `LRK_SOURCE_DIR`). Update the mapping tables in the script when product photos or slugs change, then run `npm run assets` and `npm test`.

---

## Checks and tests

Latest run on this working tree:

| Check | Result |
| --- | --- |
| `npm run lint` | Pass — 0 errors, 0 warnings |
| `npm run typecheck` | Pass — 0 errors |
| `npm test` | **143 tests passing** across 9 files (~2.5 s) |
| `npm run build` | Pass — 96 static routes generated into `out/` (with `samplePricing: true`) |
| Output audit | 584 files, ~34 MB (33.9 MB); 92 HTML files (incl. 404 variants and `/admin/`); 83 sitemap URLs; 0 GSTIN/name strings in `out/`; 0 broken internal links/images; pending policy pages are `noindex, follow` and absent from the sitemap. `/admin/` is `noindex, nofollow`, disallowed in `robots.txt`, absent from the sitemap and contains no token or private business strings. Pricing (sample mode): 62/62 product pages carry the "Sample price" marker and a visible giving price/MRP/discount; 0/62 Product JSON-LD blocks contain `offers`; no sample price appears in a `<meta name="description">`; 0 public pages still show "Price on Request" |
| Browser verification | 17 route/viewport checks (headless Chrome mobile 390×844: home, catalogue, product, category, about, wholesale, contact, privacy policy, 404; desktop 1440×900: home, catalogue, product, about, wholesale, contact, products directory, placeholder category): zero horizontal overflow, zero broken images, zero unexpected console errors (404 page and one headless-only prefetch resource hiccup excepted). In-app preview checks: "Preview pricing" bar, product-card prices/discount/sample markers, "From ₹" category cards, product price panel, search dialog results with prices, category page pricing copy. `/admin/` loads with the connection form and shows no price data until a repository is connected |

Test files:

- `src/lib/catalogue.test.ts` — search (names, codes, multi-token, category matching), filters, type/price-free sorting, grouping, counts, quick search.
- `src/lib/validation.test.ts` — phone/email validation, enquiry & wholesale validation, optional fields, spam guard, message builders.
- `src/lib/whatsapp.test.ts` — wa.me/tel/mailto builders, required opening messages, encoding of newlines/Unicode.
- `src/config/service-area.test.ts` — fail-closed default, disabled ordering, invalid PINs, approved-PIN list, city/state checks.
- `src/data/data-integrity.test.ts` — 62 products / 15 categories, unique slugs & codes, image files exist, product records hold no price/stock/rating/review fields, 62/62 products have a valid MRP & giving price entry with no orphan price keys (`price < mrp` while `SAMPLE_PRICING` is true, `price <= mrp` otherwise), two placeholder categories, pending policies, confirmed contact details, and no GSTIN/name leaks in `src/`.
- `src/lib/pricing.test.ts` — `formatINR` (Indian digit grouping), `isValidPrice`, and `getPriceBreakdown` (discount amount/percent, no-discount case, invalid and above-MRP prices returning `null`).
- `src/lib/admin-pricing.test.ts` — price-file parsing/serialisation round-trip, malformed-file errors, amount-input limits, per-row draft validation (missing values, decimals, above-MRP, preview-mode discount rule, MRP-only prices when preview is off), change detection, commit-message summaries.
- `src/lib/github-contents.test.ts` — repo/branch input checks, UTF-8 base64 round-trip (₹, en/em dashes, large payloads), Contents API reads (headers, branch ref, SHA), typed auth/forbidden/rate-limit/not-found/conflict/network errors, and publish requests (encoded path, blob SHA, branch, message).
- `src/lib/seo.test.ts` — canonicals, OG/Twitter defaults, noindex options, robots (including the `/admin/` disallow) and sitemap contents, and JSON-LD: Product markup omits `offers` while sample pricing is on (and with `includeOffers: false`), includes an INR `Offer` with the giving price when `includeOffers: true` (URL, price, `priceCurrency`, seller) and never emits availability, brand or ratings; no opening hours are emitted.

Manual post-build leak check (run before publishing):

```powershell
# Load LRK_GSTIN and LRK_GST_ASSOCIATED_NAME in this shell (from your private notes; never commit them) first.
Get-ChildItem out -Recurse -File -Include *.html,*.txt,*.js,*.json,*.xml,*.css |
  Select-String -Pattern $env:LRK_GSTIN, $env:LRK_GST_ASSOCIATED_NAME -List
# Expect no output.
```

---

## Deployment

The build output in `out/` is plain static files. Any static host works (Netlify, Cloudflare Pages, GitHub Pages, S3 + CloudFront, Firebase Hosting, nginx/Apache, etc.).

1. **Install and build** with a Node 20.9+ environment:
   ```bash
   npm ci
   npm run build
   ```
   `next.config.ts` sets `output: "export"`, `trailingSlash: true`, `images: { unoptimized: true }`. `experimental.cpus` is capped at 2 (with memory-based worker count) so the 96-route export succeeds on modest 4–8 GB machines; raise it in `next.config.ts` on larger CI runners if you want faster builds.

2. **Publish the `out/` directory** as the site root.
   - Netlify / Cloudflare Pages: build command `npm run build`, publish directory `out`.
   - Other hosts: upload the contents of `out/` (e.g. `aws s3 sync out/ s3://<bucket> --delete` + CloudFront invalidation).
   - No redirects or rewrites are required for the routes: every page is a folder with `index.html` (`/catalogue/` → `catalogue/index.html`). Configure the host's 404 page to `404.html`.
   - **For the browser price editor to work**, the host must build from the same GitHub repository and branch that `/admin/` connects to, with automatic deploys on push. If you only upload `out/` manually, `/admin/` can still commit the price file but nothing will rebuild until you run the build again.

3. **Cache headers (recommended)** — long-lived immutable caching for `/_next/static/*` (hashed filenames); short or no-cache for HTML, `sitemap.xml` and `robots.txt`.

4. **Custom domain and HTTPS** — serve at `https://lrkacupressurehealthcare.in` with HTTPS enforced. If the production origin differs, set `NEXT_PUBLIC_SITE_URL` in the build environment and rebuild so canonicals, Open Graph URLs, structured data, sitemap and robots all match.

5. **Environment variables** — set `NEXT_PUBLIC_SITE_URL` and (if used) `NEXT_PUBLIC_ENQUIRY_ENDPOINT` in the host's build settings **before** building; both are baked into the static output.

6. **Post-deploy smoke test** — using `npm run preview` locally or the live domain, check: home hero, featured/category cards (prices + "From ₹"), catalogue search/filters (`/catalogue/?q=mat&category=cupping-hijama`), a product page price panel, a placeholder category (`/categories/beauty-instruments/` — no prices, "Range on enquiry"), `/wholesale/` and `/contact/` forms (validation + WhatsApp hand-off), the delivery-zone checker, mobile drawer, 404 page, `/sitemap.xml` and `/robots.txt`. Confirm the "Preview pricing" bar/sample markers are **absent** in production (i.e. `samplePricing: false` was built) and that the chosen products' MRP, giving price and discount match the approved price list. Then open `/admin/`, connect with the owner token, change one price, publish, and confirm the host rebuilds and the new figure appears (change it back afterwards if needed).

7. **Owner editor hardening** — after the first successful login, revoke any test tokens, set a token expiry reminder, and keep the GitHub account protected with 2FA. The admin page is intentionally unlinked and `noindex`, but it is still reachable by URL; the token is the access control.

### Note on client-side navigation and static hosts

Next's App Router static export stores client-navigation RSC payloads in nested folders (for example `out/catalogue/__next.catalogue/__PAGE__.txt`) while the client requests dotted names (`/catalogue/__next.catalogue.__PAGE__.txt`). Next's own server maps one to the other; plain static hosts return 404 for those prefetch requests and Next transparently falls back to a full-page navigation. This is harmless for visitors. The bundled `npm run preview` server (`scripts/serve-export.mjs`) mirrors Next's dotted-name mapping so client-side navigation and prefetching can be previewed locally without 404 noise. If you want the same behaviour in production, add equivalent rewrites in your host config or put a CDN in front.

---

## Launch blockers and unconfirmed business facts

The site is deliberately honest wherever facts are unconfirmed. **Do not enable checkout, payments or COD until the following are supplied and approved by the owner:**

1. **Legal entity and tax disclosure** — exact registered legal name and legal structure for invoices; whether the GSTIN (supplied privately) and the associated person's name may be publicly disclosed. Both are currently kept out of the repository and unpublished site — supply them only through `.env.local` when required. GST invoice configuration and tax display rules are also unconfirmed.
2. **Store operating days** — hours `9:00 AM – 9:30 PM` are confirmed, but the days of operation are not. The site shows the hours with "call to confirm operating days" and structured data omits opening hours.
3. **Final prices, stock and catalogue master** — sample MRP and giving-price figures are currently displayed on every product (clearly marked as "sample" via `"samplePricing": true`) so the layout could be reviewed. **Before launch the owner must replace all 62 entries in `content/pricing.json` with approved actual MRP and giving prices, confirm they are current and correct, and set `"samplePricing": false`** (see [Prices](#prices--contentpricingjson)). Do not publish with placeholder figures or with the preview bar still on. Live stock/availability, variants, bulk/MOQ slabs, discount validity dates and product-level manufacturer/reseller/private-label information remain unconfirmed and are confirmed on enquiry.
4. **Missing product range data and photography** — Orthopaedic & Surgical Supports and Beauty Instruments have no individually listed products or photos yet; they show the placeholder ("Product image to be added") and "Range on enquiry". Variants for existing products are also not confirmed.
5. **Online ordering infrastructure** — payment gateway credentials and merchant setup; an owner-approved list of serviceable Hyderabad PIN codes/areas (the checker currently fails closed for every PIN); distance-based delivery charge formula, courier partner and dispatch timelines. COD is **not available** and must not be offered.
6. **Policies** — Privacy Policy, Terms & Conditions, Shipping Policy, Returns/Refunds and Disclaimer are all awaiting owner-approved wording (the earlier "Take online" answer on returns/refunds/warranty is not sufficient). They display "Policy information will be updated before online checkout." and are excluded from search indexing; the returns page should stay unpublished/pending until the return window, eligibility, refund method/timing, damaged/wrong-item process and warranty terms are confirmed.
7. **Enquiry delivery** — decide whether enquiries stay as WhatsApp/email hand-offs or are posted to a form backend via `NEXT_PUBLIC_ENQUIRY_ENDPOINT`, and who monitors and responds to them.
8. **Treatments, courses and consultations** — the owner has not confirmed whether LRK actively offers treatment sessions, courses or consultations. The site does not advertise any such services.
9. **Directions and brand assets** — verify the Google Business Profile / Google Maps directions link used for the store (currently a Google Maps search link configured in `src/data/site.ts`), and give final approval on the logo/brand assets extracted from the supplied logo file.

Unconfirmed items are intentionally absent rather than guessed: no year founded, founder story, credentials, awards, certifications, statistics, testimonials, medical/curative claims, minimum order quantities or delivery-rate formulas appear anywhere on the site.
