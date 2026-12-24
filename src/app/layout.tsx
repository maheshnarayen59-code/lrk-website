import type { Metadata, Viewport } from "next";
import type { ReactNode } from "react";
import "@fontsource-variable/inter";
import "@fontsource-variable/manrope";
import "@fontsource-variable/cormorant-garamond";
import "@fontsource-variable/cormorant-garamond/wght-italic.css";
import "./globals.css";

import { AnnouncementBar } from "@/components/AnnouncementBar";
import { CatalogueProvider } from "@/components/CatalogueProvider";
import { Footer } from "@/components/Footer";
import { Header } from "@/components/Header";
import { JsonLd } from "@/components/JsonLd";
import { PricingPreviewBar } from "@/components/PricingPreviewBar";
import { site } from "@/data/site";
import { organizationJsonLd } from "@/lib/jsonld";
import { getCatalogue } from "@/lib/store";

const defaultTitle = `${site.name} | Acupressure, Sujok & Wellness Products in Hyderabad`;

export const metadata: Metadata = {
  metadataBase: new URL(site.url),
  title: {
    default: defaultTitle,
    template: `%s | ${site.name}`,
  },
  description: site.description,
  applicationName: site.name,
  authors: [{ name: site.name }],
  creator: site.name,
  publisher: site.name,
  category: "shopping",
  keywords: [
    "LRK Acupressure Healthcare Systems",
    "acupressure products Hyderabad",
    "Sujok instruments Hyderabad",
    "magnetic therapy products",
    "cupping sets Hyderabad",
    "acupuncture needles Hyderabad",
    "TENS stimulator Hyderabad",
    "wholesale acupressure products",
    "Ramkoti X Road King Koti",
  ],
  formatDetection: { telephone: false, address: false, email: false },
  openGraph: {
    type: "website",
    locale: "en_IN",
    siteName: site.name,
    title: defaultTitle,
    description: site.description,
    images: [
      {
        url: "/images/social/og-image.jpg",
        width: 1200,
        height: 630,
        alt: "LRK Acupressure Healthcare Systems — Explore the LRK Product Catalogue",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: defaultTitle,
    description: site.description,
    images: ["/images/social/og-image.jpg"],
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-image-preview": "large",
      "max-snippet": -1,
      "max-video-preview": -1,
    },
  },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: "#071f19",
  colorScheme: "light",
};

// Pages are rendered per visit so a publish at /priceupdate/ shows straight away.
export const dynamic = "force-dynamic";

export default async function RootLayout({ children }: { children: ReactNode }) {
  const catalogue = await getCatalogue();

  return (
    <html lang="en-IN">
      <body className="bg-ivory-100 font-sans text-ink-900 antialiased">
        <a href="#main-content" className="skip-link">
          Skip to main content
        </a>
        <CatalogueProvider data={catalogue}>
          <AnnouncementBar />
          <Header />
          <PricingPreviewBar />
          <main id="main-content" tabIndex={-1} className="outline-none">
            {children}
          </main>
          <Footer />
        </CatalogueProvider>
        <JsonLd data={organizationJsonLd()} />
      </body>
    </html>
  );
}
