import type { Metadata } from "next";
import { AdminCatalogueEditor } from "@/components/AdminCatalogueEditor";

export const metadata: Metadata = {
  title: "Products and prices",
  description:
    "Private owner screen for managing LRK Acupressure Healthcare Systems products and prices.",
  robots: {
    index: false,
    follow: false,
    nocache: true,
    googleBot: { index: false, follow: false, noimageindex: true },
  },
};

export default function PriceUpdatePage() {
  return <AdminCatalogueEditor />;
}
