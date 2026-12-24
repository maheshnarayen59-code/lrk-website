import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, ArrowUpRight } from "lucide-react";
import { CategoryCard } from "@/components/CategoryCard";
import { CtaBand } from "@/components/CtaBand";
import { JsonLd } from "@/components/JsonLd";
import { PageHero } from "@/components/PageHero";
import { ProductCard } from "@/components/ProductCard";
import { WhatsAppButton } from "@/components/WhatsAppButton";
import { categories } from "@/data/categories";
import { groupProductsByCategory } from "@/lib/catalogue";
import { productItemListJsonLd } from "@/lib/jsonld";
import { buildMetadata } from "@/lib/seo";
import { getCatalogue } from "@/lib/store";
import { categoryWhatsAppLink, generalWhatsAppLink } from "@/lib/whatsapp";

export const metadata: Metadata = buildMetadata({
  title: "All Products Directory",
  description:
    "Browse every product listed in the LRK catalogue, arranged by category — acupressure instruments, Sujok, magnetic therapy, acupuncture, electrotherapy, physiotherapy, cupping, massage, yoga, pyramids, Guasha, anatomy charts and books.",
  path: "/products/",
});

export default async function ProductsIndexPage() {
  const { products } = await getCatalogue();
  const groups = groupProductsByCategory(products);
  const emptyCategories = categories.filter((category) => !groups.some((g) => g.category.slug === category.slug));

  return (
    <>
      <PageHero
        eyebrow="Product directory"
        title={
          <>
            Every product,{" "}
            <span className="serif-accent text-gold-300">arranged by category.</span>
          </>
        }
        description={`A complete, scannable directory of the ${products.length} products currently listed online. For search, filters and sorting, open the interactive catalogue.`}
        breadcrumbs={[
          { name: "Product Catalogue", href: "/catalogue/" },
          { name: "All Products", href: "/products/" },
        ]}
      >
        <Link href="/catalogue/" className="btn btn-gold">
          Open the filterable catalogue
          <ArrowRight className="h-4 w-4" aria-hidden="true" />
        </Link>
        <WhatsAppButton href={generalWhatsAppLink()} variant="outline-light">
          Ask on WhatsApp
        </WhatsAppButton>
      </PageHero>

      {/* Category jump links */}
      <div className="border-b border-line bg-ivory-50">
        <div className="container-lrk py-5">
          <p className="font-display text-[0.66rem] font-extrabold uppercase tracking-[0.2em] text-gold-700">
            Jump to a category
          </p>
          <nav aria-label="Product categories" className="mt-3 flex flex-wrap gap-2">
            {groups.map(({ category, items }) => (
              <a
                key={category.slug}
                href={`#${category.slug}`}
                className="inline-flex min-h-9 items-center gap-1.5 rounded-full border border-line bg-card px-3.5 py-1.5 text-[0.8rem] font-medium text-ink-700 transition-colors hover:border-emerald-700 hover:bg-sage-50 hover:text-forest-900"
              >
                {category.shortName}
                <span className="text-[0.68rem] font-semibold text-ink-400">{items.length}</span>
              </a>
            ))}
            {emptyCategories.map((category) => (
              <a
                key={category.slug}
                href={`#${category.slug}`}
                className="inline-flex min-h-9 items-center gap-1.5 rounded-full border border-dashed border-gold-500/60 bg-gold-100/50 px-3.5 py-1.5 text-[0.8rem] font-medium text-gold-700 transition-colors hover:border-gold-500 hover:bg-gold-100"
              >
                {category.shortName}
                <span className="text-[0.66rem] font-semibold uppercase tracking-[0.08em]">Enquiry</span>
              </a>
            ))}
          </nav>
        </div>
      </div>

      <div className="bg-paper">
        {groups.map(({ category, items }, groupIndex) => (
          <section
            key={category.slug}
            id={category.slug}
            className={groupIndex === 0 ? "pb-6 pt-14 sm:pt-16" : "border-t border-line/70 py-14 sm:py-16"}
            aria-labelledby={`heading-${category.slug}`}
          >
            <div className="container-lrk">
              <div className="flex flex-col gap-5 md:flex-row md:items-end md:justify-between">
                <div className="max-w-2xl">
                  <p className="eyebrow eyebrow-plain text-[0.64rem]">
                    {String(groupIndex + 1).padStart(2, "0")} · {items.length}{" "}
                    {items.length === 1 ? "product" : "products"}
                  </p>
                  <h2
                    id={`heading-${category.slug}`}
                    className="title-md mt-2 text-forest-900"
                  >
                    {category.name}
                  </h2>
                  <p className="mt-2.5 text-[0.92rem] leading-relaxed text-ink-600">
                    {category.summary}
                  </p>
                </div>
                <div className="flex flex-wrap items-center gap-2.5">
                  <Link
                    href={`/categories/${category.slug}/`}
                    className="btn btn-outline-dark btn-sm"
                  >
                    Category page
                    <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                  </Link>
                  <WhatsAppButton
                    href={categoryWhatsAppLink(category.name)}
                    variant="whatsapp"
                    size="sm"
                  >
                    Ask about {category.shortName}
                  </WhatsAppButton>
                </div>
              </div>

              <div className="mt-8 grid grid-cols-1 gap-4 min-[460px]:grid-cols-2 sm:gap-5 lg:grid-cols-3 xl:grid-cols-4">
                {items.map((product) => (
                  <ProductCard key={product.slug} product={product} />
                ))}
              </div>
            </div>
          </section>
        ))}

        {/* Categories with no individual listings yet */}
        {emptyCategories.length > 0 && (
          <section className="border-t border-line/70 py-14 sm:py-16" aria-labelledby="heading-range-on-enquiry">
            <div className="container-lrk">
              <p className="eyebrow eyebrow-plain text-[0.64rem]">Available on enquiry</p>
              <h2 id="heading-range-on-enquiry" className="title-md mt-2 text-forest-900">
                More ranges, confirmed on enquiry
              </h2>
              <p className="mt-2.5 max-w-2xl text-[0.92rem] leading-relaxed text-ink-600">
                These catalogue headings are part of the LRK range, but their individual products and
                photography are not listed online yet. Contact us with what you need and our team
                will confirm the available models.
              </p>
              <div className="mt-8 grid gap-5 md:grid-cols-2">
                {emptyCategories.map((category) => (
                  <CategoryCard
                    key={category.slug}
                    category={category}
                    productCount={0}
                  />
                ))}
              </div>
              <p className="mt-8 text-[0.86rem] text-ink-500">
                Prefer to search or filter by type?{" "}
                <Link
                  href="/catalogue/"
                  className="font-semibold text-emerald-800 underline decoration-gold-400 decoration-2 underline-offset-4 hover:text-forest-900"
                >
                  Open the interactive catalogue
                </Link>
                .
              </p>
            </div>
          </section>
        )}
      </div>

      <div className="bg-paper pb-20 pt-4 lg:pb-24">
        <CtaBand
          eyebrow="Cannot find it here?"
          title={
            <>
              We stock a wider range than we can{" "}
              <span className="serif-accent text-gold-300">show online.</span>
            </>
          }
          description="Send us the product name, brand or catalogue code you are looking for. Our team will check the store and confirm price and availability."
        >
          <WhatsAppButton href={generalWhatsAppLink()} variant="gold" size="lg">
            Ask on WhatsApp
          </WhatsAppButton>
          <Link href="/contact/" className="btn btn-outline-light btn-lg">
            Send an enquiry
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </Link>
        </CtaBand>
      </div>

      <JsonLd data={productItemListJsonLd(products, "All LRK Products", "/products/")} />
    </>
  );
}
