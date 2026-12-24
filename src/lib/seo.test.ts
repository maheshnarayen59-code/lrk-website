import { describe, expect, it } from "vitest";
import robots from "@/app/robots";
import sitemap from "@/app/sitemap";
import { SAMPLE_PRICING } from "@/config/pricing";
import { categories } from "@/data/categories";
import { homeFaqs } from "@/data/faqs";
import { policies } from "@/data/policies";
import { priceList } from "@/data/prices";
import { products } from "@/data/products";
import { site } from "@/data/site";
import {
  breadcrumbJsonLd,
  faqJsonLd,
  organizationJsonLd,
  policyWebPageJsonLd,
  productItemListJsonLd,
  productJsonLd,
} from "@/lib/jsonld";
import { buildMetadata } from "@/lib/seo";

describe("buildMetadata", () => {
  it("normalises canonicals with a trailing slash", () => {
    expect(buildMetadata({ title: "Catalogue", description: "Desc", path: "/catalogue" }).alternates?.canonical).toBe(
      "/catalogue/",
    );
    expect(buildMetadata({ title: "Catalogue", description: "Desc", path: "/catalogue/" }).alternates?.canonical).toBe(
      "/catalogue/",
    );
    expect(buildMetadata({ title: "Home", description: "Desc", path: "/" }).alternates?.canonical).toBe("/");
  });

  it("sets Open Graph and Twitter defaults with the default social image", () => {
    const meta = buildMetadata({ title: "About LRK", description: "About", path: "/about/" });
    expect(meta.openGraph?.title).toBe("About LRK");
    expect(meta.twitter).toMatchObject({ card: "summary_large_image" });
    expect(meta.openGraph?.images).toEqual([
      expect.objectContaining({ url: "/images/social/og-image.jpg", width: 1200, height: 630 }),
    ]);
    expect(meta.robots).toBeUndefined();
  });

  it("supports absolute titles for the home page", () => {
    const meta = buildMetadata({
      title: `${site.name} | Home`,
      description: "Desc",
      path: "/",
      absoluteTitle: true,
    });
    expect(meta.title).toEqual({ absolute: `${site.name} | Home` });
  });

  it("marks pending policy pages noindex with follow enabled", () => {
    const meta = buildMetadata({
      title: "Privacy Policy",
      description: "Pending",
      path: "/privacy-policy/",
      noindex: true,
    });
    expect(meta.robots).toEqual({
      index: false,
      follow: true,
      googleBot: { index: false, follow: true },
    });
  });
});

describe("structured data", () => {
  it("describes the organisation and store with confirmed contact details only", () => {
    const data = organizationJsonLd() as { "@graph": Array<Record<string, unknown>> };
    const store = data["@graph"].find((node) => node["@type"] === "Store")!;
    expect(store).toBeDefined();
    expect((store.address as Record<string, unknown>).postalCode).toBe("500001");
    expect(store.telephone).toEqual(["+919032519502", "+919396359701"]);
    // Opening days are unconfirmed, so no openingHours is emitted.
    expect(JSON.stringify(store)).not.toContain("openingHours");
    expect(JSON.stringify(data)).not.toContain("aggregateRating");
    expect(JSON.stringify(data)).not.toContain("priceRange");
  });

  it("emits product markup without offers, prices, availability or brand when offers are not included", () => {
    const product = products[0];
    const data = productJsonLd(product, { includeOffers: false });
    expect(data["@type"]).toBe("Product");
    expect(data.name).toBe(product.name);
    expect(data.sku).toBe(product.code);
    expect(data).not.toHaveProperty("offers");
    expect(data).not.toHaveProperty("brand");
    expect(JSON.stringify(data)).not.toMatch(/price|availability/i);
  });

  it("keeps sample prices out of structured data by default", () => {
    const data = productJsonLd(products[0]);
    if (SAMPLE_PRICING) {
      expect(data).not.toHaveProperty("offers");
      expect(JSON.stringify(data)).not.toMatch(/price|availability/i);
    } else {
      expect(data).toHaveProperty("offers");
    }
  });

  it("adds an INR offer at the giving price without inventing availability or brand", () => {
    const product = products[0];
    const pricing = priceList[product.slug];
    expect(pricing).toBeDefined();
    const data = productJsonLd(product, { includeOffers: true });
    expect(data.offers).toEqual({
      "@type": "Offer",
      url: `${site.url}/products/${product.slug}/`,
      price: pricing.price,
      priceCurrency: "INR",
      seller: { "@id": `${site.url}/#organization` },
    });
    expect(data).not.toHaveProperty("brand");
    expect(JSON.stringify(data.offers)).not.toMatch(/availability/i);
  });

  it("omits sku when a product has no catalogue code", () => {
    const noCode = { ...products[0], code: undefined };
    const data = productJsonLd(noCode);
    expect(data).not.toHaveProperty("sku");
  });

  it("builds breadcrumb, FAQ, item list and policy markup", () => {
    const crumbs = breadcrumbJsonLd([
      { name: "Product Catalogue", href: "/catalogue/" },
      { name: "About LRK", href: "/about/" },
    ]);
    expect(crumbs["@type"]).toBe("BreadcrumbList");
    expect(crumbs.itemListElement).toEqual([
      expect.objectContaining({ position: 1, name: "Product Catalogue" }),
      expect.objectContaining({ position: 2, name: "About LRK" }),
    ]);

    const faq = faqJsonLd(homeFaqs) as { "@type": string; mainEntity: unknown[] };
    expect(faq["@type"]).toBe("FAQPage");
    expect(faq.mainEntity).toHaveLength(homeFaqs.length);

    const list = productItemListJsonLd(products.slice(0, 3), "Test", "/catalogue/") as {
      numberOfItems: number;
      itemListElement: unknown[];
    };
    expect(list.numberOfItems).toBe(3);
    expect(list.itemListElement).toHaveLength(3);

    const policy = policyWebPageJsonLd(policies[0]);
    expect(policy["@type"]).toBe("WebPage");
    expect(String(policy.url)).toContain("/privacy-policy/");
  });
});

describe("robots.txt and sitemap.xml", () => {
  it("allows crawling, blocks the private admin editor and points to the sitemap", () => {
    const data = robots();
    expect(data.sitemap).toBe(`${site.url}/sitemap.xml`);
    expect(data.rules).toEqual([{ userAgent: "*", allow: "/", disallow: ["/priceupdate/"] }]);
  });

  it("includes every indexable route and excludes pending policies", async () => {
    const urls = (await sitemap()).map((entry) => entry.url);
    expect(urls).toContain(`${site.url}/`);
    expect(urls).toContain(`${site.url}/catalogue/`);
    expect(urls).toContain(`${site.url}/products/`);
    expect(urls).toContain(`${site.url}/about/`);
    expect(urls).toContain(`${site.url}/wholesale/`);
    expect(urls).toContain(`${site.url}/contact/`);
    for (const category of categories) {
      expect(urls).toContain(`${site.url}/categories/${category.slug}/`);
    }
    for (const product of products) {
      expect(urls).toContain(`${site.url}/products/${product.slug}/`);
    }
    for (const policy of policies.filter((p) => !p.approved)) {
      expect(urls).not.toContain(`${site.url}/${policy.slug}/`);
    }
    expect(new Set(urls).size).toBe(urls.length);
    const approvedPolicies = policies.filter((p) => p.approved).length;
    expect(urls).toHaveLength(6 + categories.length + products.length + approvedPolicies);
  });
});
