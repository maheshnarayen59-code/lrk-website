import type { Metadata } from "next";
import { CatalogueExplorer } from "@/components/CatalogueExplorer";
import { JsonLd } from "@/components/JsonLd";
import { PageHero } from "@/components/PageHero";
import { categories } from "@/data/categories";
import { productItemListJsonLd } from "@/lib/jsonld";
import { buildMetadata } from "@/lib/seo";
import { getCatalogue } from "@/lib/store";

export async function generateMetadata(): Promise<Metadata> {
  const { products } = await getCatalogue();
  return buildMetadata({
  title: "Product Catalogue — Acupressure, Sujok, Magnetic Therapy & Wellness Products",
  description:
    `Browse the full LRK product catalogue: ${products.length} products across ${categories.length} categories including acupressure mats, Sujok rings, magnetic belts, acupuncture needles, TENS stimulators, cupping sets, massagers, charts and books. Check prices and enquire on WhatsApp — single piece or bulk; wholesale and retail in Hyderabad.`,
  path: "/catalogue/",
  });
}

export default async function CataloguePage() {
  const { products, samplePricing: SAMPLE_PRICING } = await getCatalogue();
  return (
    <>
      <PageHero
        eyebrow="Product catalogue"
        title={
          <>
            The complete LRK{" "}
            <span className="serif-accent text-gold-300">product catalogue.</span>
          </>
        }
        description={
          SAMPLE_PRICING
            ? "Search by product name, catalogue code or keyword, then filter by category and type. Preview sample MRP and giving prices are shown on every listing — final prices are confirmed by our team before launch."
            : "Search by product name, catalogue code or keyword, then filter by category and type. Every listing shows its MRP and LRK giving price — availability and bulk pricing are confirmed personally by our team."
        }
        breadcrumbs={[{ name: "Product Catalogue", href: "/catalogue/" }]}
      >
        <span className="glass-pill">{products.length} products</span>
        <span className="glass-pill">{categories.length} categories</span>
        <span className="glass-pill">Single piece & bulk</span>
        <span className="glass-pill">
          {SAMPLE_PRICING ? "Sample prices shown" : "MRP & discount shown"}
        </span>
      </PageHero>

      <section className="section bg-paper pt-10 sm:pt-12 lg:pt-14">
        <div className="container-lrk">
          {/* Pricing & ordering notice */}
          <div className="mb-8 flex flex-col gap-4 rounded-[1.5rem] border border-gold-400/50 bg-gold-100/45 px-5 py-4 sm:flex-row sm:items-center sm:justify-between sm:px-6">
            <div className="flex items-start gap-3">
              <span className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-forest-900 font-display text-[0.8rem] font-extrabold text-gold-300">
                ₹
              </span>
              {SAMPLE_PRICING ? (
                <p className="max-w-3xl text-[0.88rem] leading-relaxed text-ink-700">
                  <strong className="font-display font-bold text-forest-900">
                    Preview pricing: sample MRP and discount figures.
                  </strong>{" "}
                  The crossed-out MRP and highlighted giving price on each listing are placeholders
                  used to preview the price layout. Final prices will be updated before launch.
                  Confirm current price, availability and bulk pricing with our team — online
                  checkout is not live yet.
                </p>
              ) : (
                <p className="max-w-3xl text-[0.88rem] leading-relaxed text-ink-700">
                  <strong className="font-display font-bold text-forest-900">
                    MRP and LRK giving price on every listing.
                  </strong>{" "}
                  The struck-through figure is the actual MRP; the highlighted price is LRK’s
                  current giving price. Bulk or quantity pricing is confirmed on enquiry. Online
                  checkout is not live yet — no payment is collected here.
                </p>
              )}
            </div>
          </div>

          <CatalogueExplorer />
        </div>
      </section>

      <JsonLd
        data={productItemListJsonLd(products, "LRK Product Catalogue", "/catalogue/")}
      />
    </>
  );
}
