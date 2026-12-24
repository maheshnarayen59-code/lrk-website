import type { Metadata } from "next";
import { AdminPriceEditor } from "@/components/AdminPriceEditor";

export const metadata: Metadata = {
  title: "Price list editor",
  description:
    "Private owner screen for updating LRK Acupressure Healthcare Systems product prices.",
  robots: {
    index: false,
    follow: false,
    nocache: true,
    googleBot: { index: false, follow: false, noimageindex: true },
  },
};

export default function PriceUpdatePage() {
  return <AdminPriceEditor />;
}
