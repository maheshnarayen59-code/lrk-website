import type { Metadata } from "next";
import { site } from "@/data/site";

const DEFAULT_OG_IMAGE = "/images/social/og-image.jpg";

type SeoInput = {
  title: string;
  description: string;
  /** Path starting with "/" and ending with "/" (trailingSlash export). */
  path: string;
  image?: string;
  noindex?: boolean;
  /** Skip the "%s | LRK …" template (used for the home page). */
  absoluteTitle?: boolean;
};

export function buildMetadata({
  title,
  description,
  path,
  image,
  noindex = false,
  absoluteTitle = false,
}: SeoInput): Metadata {
  const canonical = path === "/" ? "/" : path.endsWith("/") ? path : `${path}/`;
  const imageUrl = image ?? DEFAULT_OG_IMAGE;
  const isDefaultImage = imageUrl === DEFAULT_OG_IMAGE;

  return {
    title: absoluteTitle ? { absolute: title } : title,
    description,
    alternates: { canonical },
    openGraph: {
      type: "website",
      locale: "en_IN",
      url: canonical,
      siteName: site.name,
      title,
      description,
      images: [
        {
          url: imageUrl,
          width: isDefaultImage ? 1200 : 840,
          height: isDefaultImage ? 630 : 630,
          alt: isDefaultImage ? `${site.name} — Product Catalogue` : title,
        },
      ],
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
      images: [imageUrl],
    },
    ...(noindex
      ? {
          robots: {
            index: false,
            follow: true,
            googleBot: { index: false, follow: true },
          },
        }
      : {}),
  };
}
