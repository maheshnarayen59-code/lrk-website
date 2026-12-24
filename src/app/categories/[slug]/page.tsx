import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import {
  ArrowRight,
  ArrowUpRight,
  Check,
  Layers,
  Phone,
  ShieldCheck,
} from "lucide-react";
import { CategoryCard } from "@/components/CategoryCard";
import { CtaBand } from "@/components/CtaBand";
import { JsonLd } from "@/components/JsonLd";
import { PageHero } from "@/components/PageHero";
import { ProductCard } from "@/components/ProductCard";
import { WhatsAppButton } from "@/components/WhatsAppButton";
import { categories, categoryBySlug, withCategoryImages } from "@/data/categories";
import { site } from "@/data/site";
import { countProductsByCategory } from "@/lib/catalogue";
import { productItemListJsonLd } from "@/lib/jsonld";
import { buildMetadata } from "@/lib/seo";
import { getCatalogue } from "@/lib/store";
import { categoryWhatsAppLink, telLink } from "@/lib/whatsapp";

type PageProps = {
  params: Promise<{ slug: string }>;
};

async function loadCategory(slug: string) {
  const catalogue = await getCatalogue();
  const category = withCategoryImages(catalogue.categoryImages).find((c) => c.slug === slug);
  return { ...catalogue, category };
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { slug } = await params;
  if (!categoryBySlug[slug]) return { title: "Category not found" };
  const { products, samplePricing: SAMPLE_PRICING, category: found } = await loadCategory(slug);
  const category = found!;
  const items = products.filter((p) => p.category === category.slug);
  const description =
    items.length > 0
      ? `${category.summary} Browse ${items.length} products in the LRK ${category.name} range${
          SAMPLE_PRICING ? "" : " with MRP and LRK giving prices"
        }. Single-piece and bulk enquiries welcome. Online orders within Hyderabad city only.`
      : `${category.summary} Products in the LRK ${category.name} range are available on enquiry. Contact LRK Acupressure Healthcare Systems, Ramkoti, Hyderabad.`;

  return buildMetadata({
    title:
      items.length > 0
        ? `${category.name} — ${SAMPLE_PRICING ? "Products & Range" : "MRP, Price & Range"}`
        : `${category.name} — Range on Enquiry`,
    description,
    path: `/categories/${category.slug}/`,
    image: category.coverProduct ? category.image : undefined,
  });
}

export default async function CategoryPage({ params }: PageProps) {
  const { slug } = await params;
  const { products, samplePricing: SAMPLE_PRICING, category } = await loadCategory(slug);
  if (!category) notFound();

  const items = products.filter((p) => p.category === category.slug);
  const counts = countProductsByCategory(products, categories);
  const currentIndex = categories.findIndex((c) => c.slug === category.slug);
  const related = [1, 2, 3]
    .map((offset) => categories[(currentIndex + offset) % categories.length])
    .filter((c) => c.slug !== category.slug);

  const hasProducts = items.length > 0;
  const categoryLink = `/categories/${category.slug}/`;

  return (
    <>
      <PageHero
        eyebrow="Catalogue category"
        title={category.name}
        description={category.description}
        breadcrumbs={[
          { name: "Product Catalogue", href: "/catalogue/" },
          { name: category.name, href: categoryLink },
        ]}
        aside={
          <div className="rounded-[1.75rem] border border-gold-400/30 bg-ivory-50/[0.06] p-3 backdrop-blur-sm">
            <div className="relative aspect-[4/3] overflow-hidden rounded-[1.25rem] bg-card">
              <Image
                src={category.image}
                alt={
                  category.imageAlt ??
                  (category.coverProduct
                    ? `${category.name} product photograph from the LRK catalogue`
                    : `${category.name}: product image to be added`)
                }
                fill
                unoptimized
                priority
                sizes="(min-width:1024px) 28vw, 92vw"
                className="object-contain p-2"
              />
            </div>
            <div className="mt-3 flex items-center justify-between gap-2 px-1.5 pb-1 font-display text-[0.64rem] font-extrabold uppercase tracking-[0.16em] text-gold-200/90">
              <span>{hasProducts ? `${items.length} products listed` : "Range on enquiry"}</span>
              <span>
                {hasProducts
                  ? SAMPLE_PRICING
                    ? "Sample prices shown"
                    : "MRP & LRK price"
                  : "Price on enquiry"}
              </span>
            </div>
          </div>
        }
      />

      <section className="section bg-paper pt-12 sm:pt-14 lg:pt-16">
        <div className="container-lrk">
          <div className="grid gap-10 lg:grid-cols-12 lg:gap-12">
            {/* Sidebar */}
            <aside className="lg:col-span-3" aria-label="Category overview">
              <div className="space-y-5 lg:sticky lg:top-28">
                <div className="rounded-[1.5rem] border border-line bg-card p-5 shadow-card">
                  <h2 className="font-display text-[0.68rem] font-extrabold uppercase tracking-[0.2em] text-gold-700">
                    What’s in this category
                  </h2>
                  <ul className="mt-4 space-y-2.5">
                    {category.subgroups.map((group) => (
                      <li key={group} className="flex items-start gap-2.5 text-[0.88rem] text-ink-700">
                        <span className="mt-0.5 flex h-4.5 w-4.5 shrink-0 items-center justify-center rounded-full bg-sage-100 text-emerald-800">
                          <Check className="h-3 w-3" aria-hidden="true" />
                        </span>
                        {group}
                      </li>
                    ))}
                  </ul>

                  <div className="mt-5 flex items-center justify-between rounded-xl border border-line bg-ivory-100/70 px-3.5 py-2.5">
                    <span className="flex items-center gap-2 text-[0.8rem] font-medium text-ink-600">
                      <Layers className="h-3.5 w-3.5 text-gold-700" aria-hidden="true" />
                      Listed online
                    </span>
                    <span className="font-display text-[0.84rem] font-extrabold text-forest-900">
                      {items.length} {items.length === 1 ? "product" : "products"}
                    </span>
                  </div>

                  <WhatsAppButton
                    href={categoryWhatsAppLink(category.name)}
                    variant="whatsapp"
                    size="sm"
                    className="mt-4 w-full"
                  >
                    Ask about this range
                  </WhatsAppButton>
                  <a
                    href={telLink(site.phones[0].tel)}
                    className="mt-2.5 inline-flex w-full items-center justify-center gap-2 rounded-full border border-line px-4 py-2.5 font-display text-[0.8rem] font-bold text-forest-900 transition-colors hover:border-gold-400"
                  >
                    <Phone className="h-3.5 w-3.5 text-gold-700" aria-hidden="true" />
                    {site.phones[0].label}
                  </a>
                </div>

                <div className="rounded-[1.5rem] border border-gold-400/45 bg-gold-100/45 p-5">
                  <div className="flex items-center gap-2.5">
                    <ShieldCheck className="h-4.5 w-4.5 text-emerald-800" aria-hidden="true" />
                    <p className="font-display text-[0.8rem] font-bold text-forest-900">
                      Pricing & delivery
                    </p>
                  </div>
                  <p className="mt-2 text-[0.82rem] leading-relaxed text-ink-600">
                    Every listed product shows its MRP and LRK giving price. Bulk or quantity
                    pricing is confirmed on enquiry. Online orders are currently accepted within
                    Hyderabad city only; Cash on Delivery is not available.
                    {SAMPLE_PRICING && " Sample prices are shown for preview only."}
                  </p>
                  <Link
                    href={`/catalogue/?category=${category.slug}`}
                    className="mt-3.5 inline-flex items-center gap-1.5 font-display text-[0.78rem] font-bold text-emerald-800 transition-colors hover:text-forest-900"
                  >
                    Search within this category
                    <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                  </Link>
                </div>
              </div>
            </aside>

            {/* Main */}
            <div className="min-w-0 lg:col-span-9">
              {hasProducts ? (
                <>
                  <div className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
                    <div>
                      <p className="eyebrow eyebrow-plain text-[0.64rem]">
                        {SAMPLE_PRICING ? "Sample prices shown" : "MRP & LRK giving price"}
                      </p>
                      <h2 className="title-md mt-2 text-forest-900">
                        {items.length} {items.length === 1 ? "product" : "products"} in {category.name}
                      </h2>
                    </div>
                    <p className="max-w-sm text-[0.84rem] leading-relaxed text-ink-500 sm:text-right">
                      Tap any product for its full details, MRP, giving price and a ready-to-send
                      WhatsApp enquiry.
                    </p>
                  </div>

                  <div className="mt-8 grid grid-cols-1 gap-4 min-[460px]:grid-cols-2 sm:gap-5 xl:grid-cols-3">
                    {items.map((product, index) => (
                      <ProductCard key={product.slug} product={product} priority={index < 3} />
                    ))}
                  </div>
                </>
              ) : (
                <div className="overflow-hidden rounded-[1.75rem] border border-line bg-card shadow-card">
                  <div className="media-frame relative aspect-[16/9] max-h-[22rem] w-full">
                    <Image
                      src={category.image}
                      alt={category.imageAlt ?? `${category.name}: product image to be added`}
                      fill
                      unoptimized
                      sizes="(min-width:1024px) 66vw, 100vw"
                      className="object-contain p-3 sm:p-5"
                    />
                  </div>
                  <div className="p-6 sm:p-9">
                    <p className="eyebrow eyebrow-plain text-[0.64rem]">Available on enquiry</p>
                    <h2 className="title-md mt-2 text-forest-900">
                      This range is available on enquiry
                    </h2>
                    <p className="mt-3 max-w-2xl text-[0.94rem] leading-relaxed text-ink-600">
                      We are still adding individual product listings and photography for the{" "}
                      {category.name} range. The items below are part of what customers ask us for —
                      send us what you need and our team will confirm the available models, current
                      price and quantity options.
                    </p>

                    {category.rangeOnEnquiry && category.rangeOnEnquiry.length > 0 && (
                      <ul className="mt-6 flex flex-wrap gap-2">
                        {category.rangeOnEnquiry.map((item) => (
                          <li
                            key={item}
                            className="inline-flex items-center rounded-full border border-line bg-ivory-100 px-3.5 py-1.5 text-[0.84rem] font-medium text-ink-700"
                          >
                            {item}
                          </li>
                        ))}
                      </ul>
                    )}

                    <div className="mt-8 flex flex-wrap gap-3">
                      <WhatsAppButton
                        href={categoryWhatsAppLink(category.name)}
                        variant="whatsapp"
                        size="lg"
                      >
                        Enquire about this range
                      </WhatsAppButton>
                      <Link href="/catalogue/" className="btn btn-outline-dark btn-lg group">
                        Browse the catalogue
                        <ArrowRight
                          className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-1"
                          aria-hidden="true"
                        />
                      </Link>
                    </div>
                    <p className="mt-5 text-[0.82rem] leading-relaxed text-ink-500">
                      Online orders are currently available within Hyderabad city only. Prices are
                      confirmed on enquiry; Cash on Delivery is not available.
                    </p>
                  </div>
                </div>
              )}

              <div className="mt-8 flex flex-col items-start justify-between gap-4 rounded-[1.5rem] border border-line bg-card px-5 py-5 sm:flex-row sm:items-center sm:px-6">
                <p className="text-[0.9rem] leading-relaxed text-ink-600">
                  <strong className="font-display font-bold text-forest-900">
                    Wholesale or retail?
                  </strong>{" "}
                  Both single-piece and bulk orders are available across every category.
                </p>
                <Link href="/wholesale/" className="btn btn-primary btn-sm shrink-0">
                  Wholesale enquiries
                  <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Related categories */}
      <section className="section bg-ivory-50 pt-14 sm:pt-16">
        <div className="container-lrk">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <p className="eyebrow">Keep exploring</p>
              <h2 className="title-md mt-3 text-forest-900">Related categories</h2>
            </div>
            <Link href="/catalogue/" className="btn btn-outline-dark btn-sm group">
              All {categories.length} categories
              <ArrowRight
                className="h-3.5 w-3.5 transition-transform duration-300 group-hover:translate-x-1"
                aria-hidden="true"
              />
            </Link>
          </div>
          <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-3 lg:gap-6">
            {related.map((item) => (
              <CategoryCard
                key={item.slug}
                category={item}
                productCount={counts[item.slug] ?? 0}
              />
            ))}
          </div>
        </div>
      </section>

      <div className="bg-ivory-50 pb-20 pt-4 lg:pb-24">
        <CtaBand
          eyebrow="Not sure which model fits?"
          title={
            <>
              Tell us how you plan to use it — we’ll{" "}
              <span className="serif-accent text-gold-300">guide you.</span>
            </>
          }
          description={`Share your requirement for ${category.name} on WhatsApp. Our team will suggest available options and confirm current pricing.`}
        >
          <WhatsAppButton href={categoryWhatsAppLink(category.name)} variant="gold" size="lg">
            Ask on WhatsApp
          </WhatsAppButton>
          <Link href="/contact/" className="btn btn-outline-light btn-lg">
            Contact LRK
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </Link>
        </CtaBand>
      </div>

      {hasProducts && (
        <JsonLd
          data={productItemListJsonLd(items, `${category.name} — LRK Catalogue`, categoryLink)}
        />
      )}
    </>
  );
}
