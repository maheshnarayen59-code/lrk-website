import type { MetadataRoute } from "next";
import { categories } from "@/data/categories";
import { policies } from "@/data/policies";
import { siteUrl } from "@/data/site";
import { getCatalogue } from "@/lib/store";

export const dynamic = "force-dynamic";

/**
 * Every indexable route. Pending policies are excluded until the owner
 * approves them (their pages are also noindex until then).
 */
export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const { products } = await getCatalogue();
  const lastModified = new Date();

  const staticRoutes: Array<{ path: string; priority: number; changeFrequency: "weekly" | "monthly" }> = [
    { path: "/", priority: 1, changeFrequency: "weekly" },
    { path: "/catalogue/", priority: 0.9, changeFrequency: "weekly" },
    { path: "/products/", priority: 0.8, changeFrequency: "weekly" },
    { path: "/wholesale/", priority: 0.8, changeFrequency: "monthly" },
    { path: "/about/", priority: 0.6, changeFrequency: "monthly" },
    { path: "/contact/", priority: 0.7, changeFrequency: "monthly" },
  ];

  return [
    ...staticRoutes.map((route) => ({
      url: `${siteUrl}${route.path}`,
      lastModified,
      changeFrequency: route.changeFrequency,
      priority: route.priority,
    })),
    ...categories.map((category) => ({
      url: `${siteUrl}/categories/${category.slug}/`,
      lastModified,
      changeFrequency: "weekly" as const,
      priority: 0.7,
    })),
    ...products.map((product) => ({
      url: `${siteUrl}/products/${product.slug}/`,
      lastModified,
      changeFrequency: "weekly" as const,
      priority: 0.6,
    })),
    ...policies
      .filter((policy) => policy.approved)
      .map((policy) => ({
        url: `${siteUrl}/${policy.slug}/`,
        lastModified,
        changeFrequency: "yearly" as const,
        priority: 0.2,
      })),
  ];
}
