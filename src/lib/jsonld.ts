import type { Policy } from "@/data/policies";
import type { Faq } from "@/data/faqs";
import type { Product } from "@/data/products";
import type { ProductPrice } from "@/lib/pricing";
import { SAMPLE_PRICING } from "@/config/pricing";
import { categoryBySlug } from "@/data/categories";
import { getProductPrice } from "@/data/prices";
import { site, siteUrl } from "@/data/site";

function abs(path: string): string {
  return `${siteUrl}${path.startsWith("/") ? path : `/${path}`}`;
}

const ORG_ID = `${siteUrl}/#organization`;
const STORE_ID = `${siteUrl}/#store`;
const WEBSITE_ID = `${siteUrl}/#website`;

export function organizationJsonLd(): Record<string, unknown> {
  return {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "Organization",
        "@id": ORG_ID,
        name: site.name,
        alternateName: "LRK",
        url: siteUrl,
        logo: abs("/images/brand/lrk-logo-full.png"),
        image: abs("/images/social/og-image.jpg"),
        description: site.positioning,
        email: site.email,
        telephone: site.phones[0].tel,
        address: {
          "@type": "PostalAddress",
          streetAddress: `${site.address.line1}, ${site.address.line2}`,
          addressLocality: `${site.address.locality}, ${site.address.city}`,
          addressRegion: site.address.region,
          postalCode: site.address.postalCode,
          addressCountry: site.address.countryCode,
        },
        sameAs: [site.instagram.url],
      },
      {
        "@type": "WebSite",
        "@id": WEBSITE_ID,
        url: siteUrl,
        name: site.name,
        description: site.description,
        publisher: { "@id": ORG_ID },
        inLanguage: "en-IN",
      },
      {
        "@type": "Store",
        "@id": STORE_ID,
        name: site.name,
        url: siteUrl,
        image: [abs("/images/store/lrk-store.jpg"), abs("/images/social/og-image.jpg")],
        logo: abs("/images/brand/lrk-logo-full.png"),
        description: site.positioning,
        telephone: [site.phones[0].tel, site.phones[1].tel],
        email: site.email,
        address: {
          "@type": "PostalAddress",
          streetAddress: `${site.address.line1}, ${site.address.line2}`,
          addressLocality: `${site.address.locality}, ${site.address.city}`,
          addressRegion: site.address.region,
          postalCode: site.address.postalCode,
          addressCountry: site.address.countryCode,
        },
        areaServed: { "@type": "City", name: site.onlineOrdering.city },
        parentOrganization: { "@id": ORG_ID },
        sameAs: [site.instagram.url],
        hasMap: site.directionsUrl,
        knowsAbout: [
          "Acupressure instruments",
          "Sujok acupressure instruments",
          "Magnetic therapy instruments",
          "Acupuncture products",
          "Cupping and Hijama sets",
          "Physiotherapy and rehabilitation equipment",
        ],
      },
    ],
  };
}

export function breadcrumbJsonLd(
  items: Array<{ name: string; href: string }>,
): Record<string, unknown> {
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: items.map((item, index) => ({
      "@type": "ListItem",
      position: index + 1,
      name: item.name,
      item: abs(item.href),
    })),
  };
}

export function faqJsonLd(faqs: readonly Faq[]): Record<string, unknown> {
  return {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: faqs.map((faq) => ({
      "@type": "Question",
      name: faq.question,
      acceptedAnswer: { "@type": "Answer", text: faq.answer },
    })),
  };
}

/**
 * Product rich-result markup. Brand is omitted because LRK is a retailer and
 * distributor, not the manufacturer, and availability is never invented.
 *
 * Once final (non-sample) prices are live, an INR `Offer` is included using
 * the product's giving price. While `SAMPLE_PRICING` is true, no offer or price
 * is emitted so placeholder figures cannot leak into search results.
 * `options.includeOffers` overrides the default for tests.
 */
export function productJsonLd(
  product: Product,
  options: { includeOffers?: boolean; price?: ProductPrice } = {},
): Record<string, unknown> {
  const category = categoryBySlug[product.category];
  const data: Record<string, unknown> = {
    "@context": "https://schema.org",
    "@type": "Product",
    "@id": `${abs(`/products/${product.slug}/`)}#product`,
    name: product.name,
    description: product.description,
    image: [abs(product.image)],
    url: abs(`/products/${product.slug}/`),
    category: category?.name,
    seller: { "@id": ORG_ID },
  };
  if (product.code) {
    data.sku = product.code;
    data.additionalProperty = [
      { "@type": "PropertyValue", name: "Catalogue reference", value: product.code },
    ];
  }

  const includeOffers = options.includeOffers ?? !SAMPLE_PRICING;
  const pricing = options.price ?? getProductPrice(product.slug);
  if (
    includeOffers &&
    pricing &&
    Number.isFinite(pricing.mrp) &&
    Number.isFinite(pricing.price) &&
    pricing.price > 0 &&
    pricing.price <= pricing.mrp
  ) {
    data.offers = {
      "@type": "Offer",
      url: abs(`/products/${product.slug}/`),
      price: pricing.price,
      priceCurrency: "INR",
      seller: { "@id": ORG_ID },
    };
  }

  return data;
}

export function productItemListJsonLd(
  products: readonly Product[],
  name: string,
  urlPath: string,
): Record<string, unknown> {
  return {
    "@context": "https://schema.org",
    "@type": "ItemList",
    name,
    url: abs(urlPath),
    numberOfItems: products.length,
    itemListElement: products.map((product, index) => ({
      "@type": "ListItem",
      position: index + 1,
      url: abs(`/products/${product.slug}/`),
      name: product.name,
    })),
  };
}

export function policyWebPageJsonLd(policy: Policy): Record<string, unknown> {
  return {
    "@context": "https://schema.org",
    "@type": "WebPage",
    name: `${policy.title} | ${site.name}`,
    url: abs(`/${policy.slug}/`),
    description: policy.summary,
    isPartOf: { "@id": WEBSITE_ID },
  };
}

export { abs as absoluteSiteUrl };
