import fs from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { SAMPLE_PRICING } from "@/config/pricing";
import { categories, categoryBySlug } from "@/data/categories";
import { homeFaqs, wholesaleFaqs } from "@/data/faqs";
import { POLICY_PENDING_MESSAGE, policies } from "@/data/policies";
import { getProductPrice, priceList } from "@/data/prices";
import {
  getFeaturedProducts,
  getProduct,
  getProductsByCategory,
  productBySlug,
  productCount,
  products,
} from "@/data/products";
import { site } from "@/data/site";
import { isValidImageUrl } from "@/lib/images";

const ROOT = process.cwd();

function publicFileExists(publicPath: string): boolean {
  const relative = publicPath.replace(/^\/+/, "");
  return fs.existsSync(path.join(ROOT, "public", relative));
}

describe("catalogue data integrity", () => {
  it("contains 15 categories and at least one product", () => {
    expect(categories).toHaveLength(15);
    expect(products.length).toBeGreaterThan(0);
    expect(productCount).toBe(products.length);
  });

  it("has unique category slugs and product slugs", () => {
    const categorySlugs = categories.map((c) => c.slug);
    expect(new Set(categorySlugs).size).toBe(categorySlugs.length);

    const productSlugs = products.map((p) => p.slug);
    expect(new Set(productSlugs).size).toBe(productSlugs.length);
  });

  it("links every product to a real category and a usable image", () => {
    for (const product of products) {
      expect(categoryBySlug[product.category], `category for ${product.slug}`).toBeDefined();
      expect(product.name.trim().length, `name for ${product.slug}`).toBeGreaterThan(0);
      expect(product.description.trim().length, `description for ${product.slug}`).toBeGreaterThan(0);
      expect(product.imageAlt.trim().length, `alt for ${product.slug}`).toBeGreaterThan(0);
      expect(isValidImageUrl(product.image), product.image).toBe(true);
      if (product.image.startsWith("/")) {
        expect(publicFileExists(product.image), `missing file ${product.image}`).toBe(true);
      }
    }
  });

  it("keeps product records free of price, stock, rating and review fields (prices live in prices.ts)", () => {
    const serialised = JSON.stringify(products);
    expect(serialised).not.toMatch(/"(price|mrp|stock|rating|reviews?|discount)"\s*:/i);
    for (const product of products) {
      const text = `${product.name} ${product.description} ${(product.details ?? []).join(" ")}`;
      expect(text, product.slug).not.toMatch(/₹|rs\.?\s*\d|\bin stock\b/i);
    }
  });

  it("keeps lookup helpers consistent with the product list", () => {
    expect(Object.keys(productBySlug)).toHaveLength(products.length);
    expect(getProduct(products[0].slug)).toEqual(products[0]);
    expect(getProduct("not-a-product")).toBeUndefined();
    for (const category of categories) {
      const inCategory = getProductsByCategory(category.slug);
      expect(inCategory.every((p) => p.category === category.slug)).toBe(true);
      expect(inCategory).toHaveLength(products.filter((p) => p.category === category.slug).length);
    }
  });

  it("marks only featured products as featured", () => {
    expect(getFeaturedProducts().every((p) => p.featured === true)).toBe(true);
  });
});

describe("price list integrity", () => {
  it("pairs every product with a valid MRP and giving price, with no orphan entries", () => {
    const productSlugs = products.map((p) => p.slug).sort();
    expect(Object.keys(priceList).sort()).toEqual(productSlugs);

    for (const product of products) {
      const entry = getProductPrice(product.slug);
      expect(entry, `price for ${product.slug}`).toBeDefined();
      expect(Number.isFinite(entry!.mrp) && entry!.mrp > 0, `${product.slug} mrp`).toBe(true);
      expect(Number.isFinite(entry!.price) && entry!.price > 0, `${product.slug} price`).toBe(true);
      if (SAMPLE_PRICING) {
        // Sample prices must exercise the discount layout on every product.
        expect(entry!.price, `${product.slug} discount`).toBeLessThan(entry!.mrp);
      } else {
        // Final prices may be discounted or sold at MRP (no discount shown).
        expect(entry!.price, `${product.slug} price vs MRP`).toBeLessThanOrEqual(entry!.mrp);
      }
    }

    expect(getProductPrice("not-a-product")).toBeUndefined();
  });

  it("exposes a boolean sample-pricing switch so preview figures stay marked", () => {
    // While true, the site displays the preview pricing bar and sample markers.
    expect(typeof SAMPLE_PRICING).toBe("boolean");
  });
});

describe("category data integrity", () => {
  it("has unique slugs and an existing cover image for every category", () => {
    for (const category of categories) {
      expect(category.name.trim().length).toBeGreaterThan(0);
      expect(category.summary.trim().length).toBeGreaterThan(10);
      expect(category.description.trim().length).toBeGreaterThan(40);
      expect(category.subgroups.length).toBeGreaterThan(0);
      expect(isValidImageUrl(category.image), category.image).toBe(true);
      if (category.image.startsWith("/")) {
        expect(publicFileExists(category.image), `missing ${category.image}`).toBe(true);
      } else {
        expect(category.image.startsWith("https://"), category.image).toBe(true);
      }
    }
  });

});

describe("policy, FAQ and site data", () => {
  it("lists five policies, with only the owner-approved ones marked approved", () => {
    expect(policies.map((p) => p.slug)).toEqual([
      "privacy-policy",
      "terms-and-conditions",
      "shipping-policy",
      "returns-refunds",
      "disclaimer",
    ]);
    expect(POLICY_PENDING_MESSAGE).toBe(
      "Policy information will be updated before online checkout.",
    );
    for (const policy of policies) {
      expect(policy.approved, policy.slug).toBe(
        ['privacy-policy', 'terms-and-conditions', 'shipping-policy', 'returns-refunds', 'disclaimer'].includes(policy.slug),
      );
      expect(policy.sections.length).toBeGreaterThan(0);
      expect(policy.statusNote.length).toBeGreaterThan(10);
    }
  });

  it("has non-empty FAQ collections with unique questions", () => {
    for (const faqs of [homeFaqs, wholesaleFaqs]) {
      expect(faqs.length).toBeGreaterThanOrEqual(6);
      expect(new Set(faqs.map((f) => f.question)).size).toBe(faqs.length);
      expect(faqs.every((f) => f.answer.trim().length > 30)).toBe(true);
    }
  });

  it("uses the confirmed contact details only", () => {
    expect(site.phones[0]).toMatchObject({
      label: "+91 90325 19502",
      tel: "+919032519502",
      whatsapp: "919032519502",
      primary: true,
    });
    expect(site.phones[1]).toMatchObject({
      label: "+91 93963 59701",
      tel: "+919396359701",
      whatsapp: "919396359701",
    });
    expect(site.email).toBe("acupressurelrk@gmail.com");
    expect(site.address.postalCode).toBe("500001");
    expect(site.hours.display).toBe("9:00 AM – 9:30 PM");
    expect(site.hours.daysConfirmed).toBe(false);
    expect(site.instagram.url).toBe("https://www.instagram.com/lrk_acupressure_healthcare_sys/");
    expect(site.onlineOrdering.cityOnly).toBe(true);
  });

  it("never leaks internal GST details into public source files", () => {
    const srcDir = path.join(ROOT, "src");
    // Private values are supplied through .env.local (git-ignored); never hard-code them here.
    const forbidden = [process.env.LRK_GSTIN, process.env.LRK_GST_ASSOCIATED_NAME].filter(
      (value): value is string => Boolean(value),
    );
    const offenders: string[] = [];

    function walk(dir: string) {
      for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
        const full = path.join(dir, entry.name);
        if (entry.isDirectory()) {
          walk(full);
        } else if (/\.(ts|tsx|css)$/.test(entry.name)) {
          const relative = path.relative(ROOT, full).replace(/\\/g, "/");
          if (relative === "src/config/business-internal.ts") continue;
          if (relative.endsWith(".test.ts") || relative.endsWith(".test.tsx")) continue;
          const content = fs.readFileSync(full, "utf8");
          if (forbidden.some((needle) => content.includes(needle))) offenders.push(relative);
        }
      }
    }

    walk(srcDir);
    expect(offenders).toEqual([]);
  });
});
