# LRK ACUPRESSURE HEALTHCARE SYSTEMS
## Premium E-Commerce Website — Design & Build

**Domain:** https://acupressurelrkhealthcare.in  
**Stack:** HTML5 / CSS3 / Vanilla JS (WordPress + WooCommerce compatible)  
**Design Language:** Cinematic Wellness Commerce

---

## Project Structure

```
E:\LRK WEBSITE\
├── index.html                 # Homepage (65-section structure)
├── shop.html                  # Shop with filters + product grid
├── category.html              # Category landing (SEO-optimised)
├── product.html               # Product detail page (55/45 layout)
├── cart.html                  # Shopping cart
├── checkout.html              # Simplified WooCommerce checkout
├── professionals.html         # B2B / Professional audience page
├── bulk-enquiry.html          # Wholesale / bulk enquiry form
├── about.html                 # Brand story
├── contact.html               # Contact + Hyderabad store
├── store.html                 # Store location page
├── blog.html                  # Wellness & Therapy Journal
├── wishlist.html              # Saved products
├── account.html               # My Account dashboard
├── css/
│   ├── variables.css          # Design tokens (colors, type, spacing)
│   ├── components.css         # UI components (nav, cards, buttons)
│   ├── layout.css             # Page sections & responsive
│   └── animations.css         # Micro-interactions & scroll reveals
├── js/
│   └── main.js                # All interactions (search, cart, WhatsApp, etc.)
├── images/
│   ├── hero/                  # Hero product composition
│   ├── categories/            # Category card images
│   ├── products/              # Product catalogue images
│   ├── brand/                 # Logos & brand assets
│   └── (placeholders use Unsplash)
├── fonts/                     # Self-host fonts here (recommended)
└── pages/                     # Reserved for future page templates
```

---

## Brand Color System (permanent LRK visual system)

| Token | Hex | Usage |
|-------|-----|-------|
| Primary Emerald | `#063D2D` | Nav, strong sections, buttons, footer |
| Deep Forest | `#021C16` | Cinematic sections, luxury backgrounds |
| Metallic Gold | `#D4AF37` | Logo accents, fine borders, hover states |
| Champagne Gold | `#E8C96A` | Subtle highlights, gradients |
| Warm Ivory | `#F6F1E7` | Primary light background |
| Pure White | `#FFFFFF` | Cards, contrast, readable type |
| Sage | muted | Natural accents only |

## Typography

- **Editorial:** Cormorant Garamond (heroes, luxury headings)
- **Functional:** Inter (nav, product names, prices, forms, checkout)
- Self-host fonts in `/fonts` for performance (recommended over Google Fonts)

---

## Key Features Implemented

### Homepage (65-section structure, in order)
1. Announcement Bar (rotating, slim, non-aggressive)
2. Sticky Navigation (blur background, WhatsApp CTA)
3. Cinematic Hero (editorial headline, 3D-style product composition, gold glow)
4. Hero Animation (line-by-line reveal, product rise 20–30px, golden light, pointer parallax desktop only)
5. Mobile Hero (redesigned, thumb-friendly Shop + WhatsApp CTAs)
6. Trust Strip (desktop + mobile scrollable cards)
7. Shop by Category (asymmetrical premium grid, 6 cards)
8. Featured Professional Equipment (dark emerald section, 5 products)
9. Acupressure Wellness Collection (warm ivory, lifestyle visual)
10. Professional Audience Section (6 practitioner cards)
11. Best Sellers (product grid)
12. Product Finder (guided, lightweight)
13. Promotional Equipment Banner (cinematic)
14. New Arrivals (horizontal carousel, 1.2 cards mobile)
15. Why LRK (6 trust blocks)
16. Professional / B2B CTA
17. Customer Reviews (genuine-style cards)
18. Visit Hyderabad Store (storefront + details)
19. Educational / Journal Content
20. Newsletter / Catalogue CTA
21. Premium Footer (multi-column, gold ribbon, policies)

### WooCommerce Compatibility
- Variable & simple products, sale prices, inventory, SKU
- Product categories, tags, attributes, reviews
- Wishlist integration, product comparison, coupons
- Shipping, tax, checkout, order emails, customer accounts

### Performance & Core Web Vitals
- CSS transforms/opacity animations only
- `prefers-reduced-motion` respected
- Lazy loading, responsive images, deferred JS
- WebP/AVIF ready (replace Unsplash placeholders with optimised LRK assets)

### Accessibility
- Skip link, keyboard navigation, visible focus states
- Semantic headings, ARIA labels, contrast ratios
- Reduced-motion support, touch-friendly controls

### WhatsApp Integration
- Floating desktop button (lower-right)
- Sticky mobile CTA on product pages
- Pre-filled message: "Hello LRK Team, I am interested in [Product Name]..."

---

## WordPress + WooCommerce Adaptation Guide

This frontend is structured to be converted into a WordPress block theme or used with a performance-conscious page builder.

### Recommended conversion path
1. **Create a block theme** (`wp-content/themes/lrk-healthcare/`)
2. **Move CSS** into `style.css` and enqueue via `functions.php`
3. **Move JS** into theme assets, enqueue in footer with `defer`
4. **Convert reusable sections to Gutenberg blocks / block patterns:**
   - Hero, Category Cards, Product Grids, Promotion Banners
   - Trust Blocks, Testimonials, FAQs, CTA Sections
   - Professional Enquiry, Newsletter
5. **WooCommerce templates:** Override `single-product.php`, `archive-product.php`, `cart.php`, `checkout.php` to match this design
6. **LRK team can manage:** products, prices, banners, offers, blogs, videos, pages via WP admin — no developer dependency

### Custom Post Types / Blocks to register
- `lrk_hero`, `lrk_category_grid`, `lrk_product_grid`, `lrk_trust_strip`
- `lrk_professional_enquiry`, `lrk_newsletter`, `lrk_testimonial`

### WooCommerce hooks to use
- `woocommerce_before_single_product_summary` — product gallery
- `woocommerce_single_product_summary` — price, add-to-cart, WhatsApp enquiry
- `woocommerce_after_single_product_summary` — product tabs
- `woocommerce_before_cart`, `woocommerce_before_checkout` — trust reassurance

---

## Image Direction (replace Unsplash placeholders)

Three styles:
1. **Catalogue** — clean isolated product (white/ivory background)
2. **Professional** — therapist/clinic environment
3. **Cinematic** — premium product hero (emerald + gold lighting)

Use WebP/AVIF, responsive `srcset`, preload critical hero image.

---

## Browser Support

Modern evergreen browsers. CSS custom properties, Flexbox, Grid, Intersection Observer used throughout. No IE11 support required.

---

## Contact / Support

- WhatsApp: +91 9876543210
- Store: Ramkoti X Road, King Koti, Hyderabad – 500001
- Email: info@acupressurelrkhealthcare.in
- Primary CTA: Explore Products
- Secondary CTA: Get Catalogue on WhatsApp
