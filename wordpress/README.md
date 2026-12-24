# LRK Acupressure Healthcare Systems — WordPress theme

This folder holds the WordPress delivery of the LRK website for
`https://acupressurelrkhealthcare.in/` (Hostinger).

- `lrk-acupressure/` — the custom WordPress theme (design, templates, forms, importer, settings, bundled catalogue data).
- `lrk-acupressure.zip` — the same theme packed for upload through WordPress admin.

The earlier Next.js site at the repository root (`E:\LRK WEBSITE`) is the design/content reference and is untouched by this folder.

---

## 1. What you need

| Requirement | Value |
| --- | --- |
| WordPress | 6.5 or newer (tested on 7.2) |
| PHP | 8.1 or newer (tested on 8.5) |
| WooCommerce plugin | Installed **and active** (tested on 11.3.2) — it holds the catalogue |
| WordPress admin login | An administrator account on the Hostinger WordPress install |

The site is a **catalogue with WhatsApp enquiry hand-off**. It deliberately has **no cart, no checkout, no payment gateway and no Cash on Delivery**. Online orders are accepted within Hyderabad city only; single-piece and bulk enquiries both go through WhatsApp/phone.

---

## 2. Install the theme

1. Sign in to WordPress admin (`https://acupressurelrkhealthcare.in/wp-admin/`).
2. Go to **Appearance → Themes → Add New → Upload Theme**.
3. Choose `lrk-acupressure.zip` and click **Install Now**.
4. Click **Activate**.

Activating the theme once also sets pretty permalinks (`/%postname%/`), the WooCommerce product/category bases (`/products/`, `/categories/`), INR currency and India (Telangana) as the store country, and turns WooCommerce order tracking and Cash on Delivery off.

> The theme works without WooCommerce active so you cannot lock yourself out, but the catalogue and importer need WooCommerce active.

---

## 3. Run the starter importer (one click)

Go to **LRK Store → Starter Importer** and click **Run starter import**.

It fills the empty WordPress/WooCommerce install with the approved LRK starter content:

- **15 product categories** (WooCommerce → Products → Categories).
- **62 products** (WooCommerce → Products) with SKU = catalogue code, category, description, photo, type, keywords and details.
- **62 product photos** imported into the Media Library (deduplicated — re-running never adds them twice; if a bundled photo changes, the importer refreshes the existing attachment in place, keeping its Media Library ID and alt text).
- **Pages**: Home (set as the front page), Product Catalogue, About LRK, Wholesale, Contact LRK, and the five policy pages (Privacy Policy, Terms & Conditions, Shipping & Delivery Policy, Returns & Refunds Policy, Disclaimer).
- The **LRK Primary** menu, assigned to the theme's header/footer location.
- The unused WooCommerce **Shop / Cart / Checkout / My Account** pages are redirected to `/catalogue/`.
- It removes the untouched default WordPress demo content (*Hello world!* and *Sample Page*).

**Safe to run again:** products, categories, pages and media are matched in place and updated, never duplicated. An approved policy status and owner-written policy text are preserved.

### Two important warnings

- **A re-run resets product prices, names, descriptions, photos and categories back to the bundled catalogue.** Replace prices only after your final importer run.
- **Do not click the importer a second time just because it feels slow.** On a fresh Hostinger/MySQL install the first run may take 30–90 seconds while 62 photos are imported. If the page times out, wait a moment and click **Run starter import** again — it resumes safely and only adds what is still missing.

Expected result after a clean first run: 15 categories, 62 products, 62 media images, 10 pages (5 core + 5 policies), 5 menu items, 0 errors, and **Sample pricing mode: ON**.

---

## 4. Replace the prices and switch sample pricing OFF

All 62 price pairs currently in the catalogue are **sample figures** (two numbers per product: MRP and the LRK giving price). While sample pricing mode is ON, the site shows a preview bar, “Sample price” markers and sample notices, and keeps prices out of page metadata and Google structured data.

For each product, go to **Products → All Products** and click **Edit**:

| WooCommerce field | What to enter |
| --- | --- |
| **Regular price** | Actual **MRP** |
| **Sale price** | **LRK giving price** (must be lower than the MRP; the theme calculates and shows the discount/saving) |
| **SKU** | Catalogue code (leave as imported) |

Save each product. To make bulk work quicker, WordPress's **Screen Options → Number of items per page** and WooCommerce's **quick edit** can both be used.

When **every** product has its real MRP and LRK giving price:

1. Go to **LRK Store → Store Settings**.
2. Under **Pricing preview**, untick **Sample pricing mode**.
3. Click **Save LRK settings**.

What changes when it is OFF:

- The top preview bar, “Sample price” markers and sample wording disappear.
- Listings show the MRP, the LRK giving price and the saving.
- Product metadata and structured data include the Offer price.
- The catalogue hero reads “MRP and LRK giving price on every listing …” and the announcement marquee drops “Preview: sample prices shown”.

You can switch it back ON at any time to re-hide prices while you check them.

> Prices are only ever shown on the site pages. Nothing is sold or charged online — every price enquiry goes through WhatsApp/phone.

---

## 5. Policy pages (pending → approved)

The five policy pages start as **Pending**:

- Each page shows the notice **“Policy information will be updated before online checkout.”**
- The footer links carry a small **Pending** badge.
- The page is served with `noindex, follow` so search engines do not index a draft policy.

To approve a policy:

1. Go to **Pages** and edit e.g. **Privacy Policy**.
2. In the right-hand sidebar, open the **LRK policy status** box.
3. Choose **Approved** and click **Update**.

What changes:

- The pending notice and the page's Pending pill disappear (the footer badge disappears once all five are approved).
- The page becomes indexable (`noindex` is removed).
- The footer note about pending policies disappears when no policy is pending.

**Editing the text:** type your approved policy copy into the normal page editor. Your written content replaces the bundled draft. If the page editor is left empty, the theme shows its bundled draft policy. Re-running the importer never overwrites page content you have edited.

> The pending notice text refers to online checkout because the policies must be finalised before any checkout is enabled. The site does not currently have a checkout.

---

## 6. Store settings (LRK Store → Store Settings)

Most public store details are edited in one place: **LRK Store → Store Settings**. Changes flow through the header, footer, contact sections, WhatsApp links, forms, delivery PIN checker and structured data.

- Business name, short name, tagline, meta description, business positioning (footer), business type.
- Primary and secondary phone numbers (display text, `tel:` link, WhatsApp digits with country code first, e.g. `919032519502`).
- Email address.
- Address lines, locality, city, state, PIN code, country.
- Store hours and hours note.
- Instagram handle and URL.
- Online-order city, online ordering note and short note.
- Google Maps directions URL and map search label.
- Announcement marquee items (one per line; `{hours}` inserts the store hours).
- **Sample pricing mode** (section 4).

Opening days are intentionally not listed (they have not been confirmed by the owner). Store hours are shown as `9:00 AM - 9:30 PM`.

---

## 7. Editing products, categories and photos

**Products** — **Products → All Products**:

- Name and description (the description is used for the card, the product page, search and metadata).
- **Regular price** = MRP, **Sale price** = LRK giving price.
- **SKU** = catalogue code.
- Product image (Media Library).
- Product category (check exactly one LRK category).
- Custom fields already attached to the product: type (`_lrk_type`), keywords (`_lrk_keywords`), details bullets (`_lrk_details`), featured flag (`_lrk_featured`) and display order (`_lrk_order`).
- Reviews are disabled by the theme/importer (no invented ratings or reviews are shown).

**Categories** — **Products → Categories**: name, slug, description and the LRK category fields (short name, summary, icon, image, cover product, subgroups, order) managed through the category term meta.

**Photos and studio visuals** — every product uses the real LRK catalogue photograph, re-presented as a 1024 × 1024 studio visual: 46 items are clean cut-outs floating on the warm ivory / champagne-gold backdrop, 15 items are shown as rounded photo tiles on the same backdrop, and one product (**LRK Magnetic Back & Belly Belt – 12 Magnet**) uses the owner-supplied *Magnetic Back & Belly Belt* banner centred in the same square frame with a softly extended backdrop (like the category banners). All product and category frames are square so the grids line up. All 15 category covers use owner-supplied display banners (*Acupuncture Instruments*, *Sujok Acupressure Instruments*, *Magnetic Therapy Instruments*, *Orthopaedic & Surgical Supports*, *Acupuncture Products*, *Electrotherapy Devices for Pain Relief*, *Physiotherapy and Rehabilitation Essentials*, *LRK Cupping & Hijama Therapy Set*, *LRK Massage Equipment Wellness Banner*, *Yoga & Naturopathy Wellness Banner*, *Pyramid & Vaastu Wellness Collection*, *Guasha & Moxa Wellness Tools*, *LRK Beauty Instruments Spa Banner*, *LRK Anatomy Models & Charts Banner* and *LRK Books & Publications Showcase* — all 1024 × 1024 with softly extended backdrop) and their own alt text (`imageAlt` in `data/categories.json`). The first four banners replaced earlier `placeholder.svg` covers; the others replaced earlier product-photo covers. `placeholder.svg` remains only as the fallback file. The **LRK Sujok Ring Ball – 7 Colour** and **LRK Magnetic Back & Belly Belt – 12 Magnet** product visuals use owner-supplied reference images: the red ring-ball photo (with the five colour rings shown at the top) as a studio plate, and the back-and-belly belt banner as a banner tile.

**Owner's LRK Catalogue PDF (2013) — 13 product photos upgraded.** The photos embedded in the owner-supplied catalogue PDF (*Acupressure Catloge_New Final.pdf*) were inspected page by page. Where the PDF held a better, clearer or more accurate LRK catalogue photo than the earlier visual, the product image was rebuilt from that embedded PDF photo in the same studio style, and the alt text / description was updated to match the new photo:

| Product | New PDF-sourced photo | Style |
| --- | --- | --- |
| Acupressure Mat I – Super with Copper | Yellow mat with red pyramid centre and copper coin nodes (A-1A Mat New With Copper — corrects the earlier red/yellow mat) | cut-out |
| LRK Multiplex Massager – Pyramidal | Orange pyramidal roller massager (higher-resolution catalogue photo) | cut-out |
| Acupuncture Needles with Tube – Pack of 100 | Blister packs and loose needles, all sizes | photo tile |
| LRK Acu Magnetic Bed Sheet | Folded blue/red grid sheet with straps (replaces a glitched plate) | cut-out |
| LRK Acu Magnetic Bed Sheet – Deluxe | Folded stack in blue, pink and red (replaces a glitched plate) | cut-out |
| LRK Magnetic Water Stand | Blue multi-petal stand with red base (was a blurry red stand) | cut-out |
| LRK Sujok Ring – Wrist / Vega | Silver spring-point ring on brown background (was a pixelated tile) | photo tile |
| LRK Sujok Massage Ring – Colour / Medium | Four colour rings — turquoise, yellow, white and red (was a blurry single yellow ring) | cut-out |
| LRK Sujok Paper Tape | Two labelled rolls of paper tape (was a blurry single roll) | photo tile |
| LRK Portable Steam Sauna | Silver tent-style enclosure (was a pixelated blue sauna with a person) | photo tile |
| LRK Hand Grip – Deluxe | Green spring-loaded hand grip with wrist strap (A-171) | cut-out |
| LRK Pyramid Set – White 8" | White multi-tier pyramid set (201 × 227 PDF photo) | cut-out |
| LRK High Power Magnet – 'U' Shape | Red and blue U-shaped magnets, cleaner cut-out | cut-out |

The other 49 product visuals were kept as they were at the time of the PDF pass (48 earlier studio visuals plus the owner-supplied Sujok Ring Ball): the PDF's embedded photos for those items are small (mostly 80–200 px wide), absent, or show a different model, so replacing the existing studio visuals would have reduced quality. The PDF pass did not touch the owner-supplied images. The **LRK Magnetic Back & Belly Belt – 12 Magnet** was updated separately afterwards from the owner's *LRK Magnetic Back & Belly Belt* banner.

- To change any product photo: edit the product in **Products** and replace its image. The theme shows the product's featured image first, so your photo overrides the bundled visual immediately.
- On hover, product cards, the home hero collage and the product-page stage tilt in 3D with a soft light glare (mouse/pen only). Each product page also has a **3D view** button: drag or use the arrow keys to rotate, scroll / pinch / **+ −** to zoom, with **Auto-rotate**, **Reset view**, **Esc** or a backdrop click to close. It rotates and magnifies that product's real studio photograph in 3D space — the copy describes it as a photo view, not a 3D model. It works with mouse, touch and keyboard, and is reduced automatically for visitors who prefer reduced motion.
- Re-running the importer resets product images back to the bundled studio visuals.

**Pages** — **Pages**: Home, Product Catalogue, About LRK, Wholesale and Contact LRK are template-driven. Their layout is supplied by the theme; editing their content does not change the layout. Edit the wording in the theme templates if needed.

**Menus** — **Appearance → Menus**: the **LRK Primary** menu is assigned to the header/footer location and contains the five main links (Home, Product Catalogue, About LRK, Wholesale, Contact LRK).

**Forms** — every enquiry form (product enquiry, wholesale enquiry, contact form) and the delivery PIN checker:

1. Validate your input in the browser first (field errors, character counters, honeypot and a minimum fill-time guard against bots).
2. Then prepare a **WhatsApp message** and show *“Your message is ready — it has not been sent yet.”*
3. You choose to **Send on WhatsApp**, send by **email**, or **Copy message**. Nothing is transmitted until you press send in WhatsApp or your email app.

No form data is stored on the website and no form plugin or external service is required.

**Delivery PIN checker** (on the Contact page): checks that a PIN looks like a valid 6-digit Indian PIN code and explains that the LRK team confirms serviceability and delivery on WhatsApp. It does not promise delivery and makes no COD claim.

---

## 8. Routes and behaviour

| Address | What it shows |
| --- | --- |
| `/` | Home (set as the front page by the importer) |
| `/catalogue/` | Product Catalogue with search, category/type filters and sorting (`?q=`, `?category=`, `?type=`, `?sort=`) |
| `/products/` | Full product directory, grouped by category |
| `/products/<product-slug>/` | Single product page with MRP, LRK giving price, saving, enquiry form and the 3D photo view |
| `/categories/<category-slug>/` | Category page |
| `/about/`, `/wholesale/`, `/contact/` | Core pages |
| `/privacy-policy/`, `/terms-and-conditions/`, `/shipping-policy/`, `/returns-refunds/`, `/disclaimer/` | Policy pages |
| `/shop/`, `/cart/`, `/checkout/`, `/my-account/` | Redirect to `/catalogue/` (no shop, cart or checkout) |

Search, filters and sort work without a page builder and survive JavaScript being disabled (cards are rendered server-side; JavaScript only filters them).

---

## 9. Hostinger notes

- **PHP version:** set PHP 8.1 or newer in hPanel → Advanced → PHP Configuration. PHP 8.2/8.3 is a good default.
- **WooCommerce:** keep it installed and active. It is used only as the catalogue manager; the theme dequeues its front-end CSS/JS, so store scripts and trackers do not load on the public site.
- **First import time:** see section 3. If the import is interrupted, simply run it again.
- **Caching:** after switching Sample pricing mode or approving a policy, purge the Hostinger/LiteSpeed cache (hPanel → Speed → Cache Manager, or the cache plugin's “Purge All”), otherwise visitors may see the older cached pages. Product and page edits made in WordPress admin normally purge automatically.
- **No checkout:** do not enable WooCommerce Cart/Checkout blocks or payment gateways on this site; the theme redirects those pages to `/catalogue/`.
- **Backups:** take a Hostinger backup (or use a backup plugin) before running the importer and before large price edits.
- **Email:** the contact email shown on the site is `acupressurelrk@gmail.com`. Forms hand off to WhatsApp/email apps on the visitor's device; no mail server configuration is needed for the forms.

---

## 10. What was verified locally (and what was not)

Verified on a local WordPress 7.2 + WooCommerce 11.3.2 + PHP 8.5 install with the theme active and the importer run:

- Clean import: 62 products, 15 categories, 62 media images, 10 pages, 0 errors; re-run updates in place with no duplicates and 0 PHP notices.
- All key routes return the expected status (200 for pages, 302 for `/shop/`, `/cart/`, `/checkout/`, `/my-account/` → `/catalogue/`, styled 404 for unknown URLs).
- Browser checks (headless Chrome) for home, catalogue filters/sort/deep links/empty state, global search, product enquiry, wholesale and contact forms, WhatsApp hand-off, copy/edit/spam-guard, delivery PIN checker, mobile drawer and layout overflow, pending policy page.
- Sample pricing ON ↔ OFF: preview bar, “Sample price” markers, Offer structured data and price-bearing metadata switch correctly; setting restored to ON.
- Policy approve ↔ pending: `noindex, follow` and the notice switch correctly; invalid nonce ignored; re-running the importer preserves an approved status and owner-written policy text.
- Media refresh: after the studio visuals replaced the bundled photos, re-running the importer replaced all 62 attachment files in place (1024 × 1024, regenerated thumbnails) with no duplicates and no PHP notices.
- PDF catalogue upgrades: 13 product photos rebuilt from the embedded photos in *Acupressure Catloge_New Final.pdf*; the 13 existing attachments were refreshed in place (same attachment IDs, 1024 × 1024, regenerated subsizes, 62 LRK attachments + WooCommerce placeholder, no duplicates, `debug.log` empty). Product pages, the catalogue page and the relevant category pages returned HTTP 200 with the new photo and updated alt text; headless Chrome showed all new photos loaded, 0 broken images and 0 console errors. The owner-supplied images were left untouched.
- Studio visuals and 3D showcase (headless Chrome, desktop + 390 px touch emulation): product and category frames are square with `object-fit: cover`; hover tilt works on the hero collage, catalogue cards and product stage; the 3D viewer opens by mouse, touch and click (drag, arrow keys, wheel/buttons, pinch zoom, auto-rotate, reset, Esc / backdrop / close button, focus trap, focus restore, scroll lock); `prefers-reduced-motion` disables tilt and auto-rotate; no horizontal overflow at 390 px; 0 console errors.
- Category covers: all 15 category cards on the home page, their category-page covers and their `og:image` use the owner-supplied *Acupuncture Instruments* / *Sujok Acupressure Instruments* / *Magnetic Therapy Instruments* / *Orthopaedic & Surgical Supports* / *Acupuncture Products* / *Electrotherapy Devices for Pain Relief* / *Physiotherapy and Rehabilitation Essentials* / *LRK Cupping & Hijama Therapy Set* / *LRK Massage Equipment Wellness Banner* / *Yoga & Naturopathy Wellness Banner* / *Pyramid & Vaastu Wellness Collection* / *Guasha & Moxa Wellness Tools* / *LRK Beauty Instruments Spa Banner* / *LRK Anatomy Models & Charts Banner* / *LRK Books & Publications Showcase* banners with descriptive alt text; no category uses a plain product-photo cover or `placeholder.svg` any more. The Orthopaedic banner (1024 × 1024, `orthopaedic-surgical-supports.webp`) replaced the `placeholder.svg` cover for that category, and the category description no longer says photography is pending; the Beauty Instruments banner (1024 × 1024, `beauty-instruments.webp`, 112,034 bytes) replaced the last `placeholder.svg` category cover, and its description no longer says photography/model details are being added — `placeholder.svg` now remains only as the fallback file and no page on the home, category or catalogue pages references it. The Acupuncture Products banner (1024 × 1024, `acupuncture-products.webp`, 132,626 bytes) replaced that category's earlier product-photo cover; the Electrotherapy & Stimulators banner (1024 × 1024, `electrotherapy-stimulators.webp`, 104,532 bytes) replaced that category's earlier TENS-product-photo cover (the five products in the category are unchanged, and the page still lists them); the Physiotherapy & Rehabilitation banner (1024 × 1024, `physiotherapy-rehabilitation.webp`, 130,532 bytes) replaced that category's earlier spine-traction product-photo cover (the three products in the category are unchanged); the Cupping & Hijama banner (1024 × 1024, `cupping-hijama.webp`, 137,678 bytes) replaced that category's earlier vacuum-cupping product-photo cover (the five products in the category are unchanged); the Massage Equipment banner (1024 × 1024, `massage-equipment.webp`, 135,772 bytes) replaced that category's earlier body-relief-massager product-photo cover (the five products in the category are unchanged); the Yoga & Naturopathy banner (1024 × 1024, `yoga-naturopathy.webp`, 145,734 bytes) replaced that category's earlier neti-pot product-photo cover (the four products in the category are unchanged); the Pyramid & Vaastu Products banner (1024 × 1024, `pyramid-vaastu.webp`, 152,090 bytes) replaced that category's earlier product-photo cover (the five products in the category are unchanged); the Guasha & Moxa Tools banner (1024 × 1024, `guasha-moxa-tools.webp`, 134,106 bytes) replaced that category's earlier product-photo cover, and the category description no longer says moxa photography is being added (the one product in the category is unchanged); the Beauty Instruments banner (1024 × 1024, `beauty-instruments.webp`, 112,034 bytes) replaced that category's `placeholder.svg` cover, and the category description no longer says photography/model details are being added (the category is range-on-enquiry with no products); the Anatomy Models & Charts banner (1024 × 1024, `anatomy-models-charts.webp`, 160,566 bytes) replaced that category's earlier product-photo cover (the five products in the category are unchanged); the Books & Publications banner (1024 × 1024, `books-publications.webp`, 160,544 bytes) replaced that category's earlier product-photo cover (the three products in the category are unchanged); the Sujok Ring Ball product photo was not changed. Every one of the 15 category pages, the home page and the catalogue page returned HTTP 200 with its banner loaded, 0 placeholder references and 0 stale product-photo alt text.
- Owner-supplied product banner: the **LRK Magnetic Back & Belly Belt – 12 Magnet** product (`magnetic-back-belly-belt-551`, attachment ID 47) was rebuilt from the *LRK Magnetic Back & Belly Belt* banner as a 1024 × 1024 banner tile (179,058 bytes; subsizes regenerated in place, no duplicates), with alt/description updated. The three hard-coded hero-collage alt attributes in `template-parts/lifted/home-a.html` were brought in line with `products.json` (copper mat, Sujok ring ball, back & belly belt). Product, category, home and catalogue pages returned HTTP 200 with the new images and alt text; the live browser tabs showed 0 broken images and 0 console errors; `debug.log` empty; sample pricing ON; 5 policies pending.
- No GSTIN, proprietor name or private data appear anywhere in the theme or public output.

**Not yet verified on the live Hostinger server:** the actual upload/activation, the importer on Hostinger's MySQL/PHP setup (execution time and file permissions), LiteSpeed caching behaviour, and the real domain's SSL/redirects. These need to be confirmed after installing on the live site.

**Node.js note:** the dev machine already has Node.js v26.15.0 (`C:\Program Files\nodejs\node.exe`), which satisfies Node 20.9+; `npm.cmd` / `npx.cmd` work (PowerShell may block `npm.ps1` because of the execution policy — use `npm.cmd` instead).

---

## 11. Theme file map

```
lrk-acupressure/
  style.css                  Theme header + small WordPress-specific CSS
  functions.php              Loads inc/*, lifted-fragment helper
  header.php / footer.php    Shared header, nav, footer, hand-off <template>
  front-page.php             Home layout
  page-catalogue.php         Catalogue page + filter explorer
  directory.php              /products/ all-products directory
  single-product.php         Product page (price block + enquiry form)
  taxonomy-product_cat.php   Category page
  page-about.php, page-wholesale.php, page-contact.php, page-policy.php
  page.php, index.php, 404.php
  inc/
    setup.php                Theme supports, assets, route guards, redirects
    settings.php             LRK Store settings + sample-pricing switch
    importer.php             Starter importer + policy status meta box
    policies.php             Pending/approved policy helpers
    forms.php                Form markup, validation and hand-off markup
    seo.php                  Meta tags, robots, JSON-LD, sitemap helpers
    helpers.php, template-tags.php, icons.php, data.php
  data/                      Bundled catalogue, prices, policies, FAQs, site settings
  template-parts/lifted/     Approved static markup fragments (home, about, contact, …)
  assets/
    css/lrk.css              Compiled design system (Deep Emerald / Forest / Champagne Gold / Warm Ivory)
    css/lrk-showcase.css     Square-frame alignment, 3D tilt + glare, 3D photo viewer
    js/lrk.js                Front-end behaviour (nav, search, catalogue, forms, PIN checker)
    js/lrk-showcase.js       Pointer tilt + accessible 3D photo viewer (drag / keys / pinch / auto-rotate)
    media/*.woff2            Self-hosted fonts (no Google Fonts requests)
    images/                  Product photos, category art, brand, store, social, favicons
```

---

## 12. Quick checklist for going live

1. Back up the Hostinger site.
2. Upload and activate `lrk-acupressure.zip`.
3. Make sure WooCommerce is active, then run **LRK Store → Starter Importer** (re-run if it times out).
4. Open the site and check the home page, catalogue, a product page and the contact form.
5. Replace all 62 Regular prices (MRP) and Sale prices (LRK giving price) in **Products**.
6. In **LRK Store → Store Settings**, untick **Sample pricing mode** and save; purge cache.
7. Edit and approve the five policy pages via the **LRK policy status** box.
8. Check phone/WhatsApp numbers, email and address in **LRK Store → Store Settings**.
9. Purge cache again and test on a phone.
