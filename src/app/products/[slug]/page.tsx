import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import {
  ArrowDown,
  ArrowRight,
  ArrowUpRight,
  Check,
  Clock,
  Mail,
  MapPin,
  Phone,
  ShieldCheck,
  Truck,
} from "lucide-react";
import { Breadcrumbs } from "@/components/Breadcrumbs";
import { CtaBand } from "@/components/CtaBand";
import { EnquiryForm } from "@/components/EnquiryForm";
import { JsonLd } from "@/components/JsonLd";
import { ProductCard } from "@/components/ProductCard";
import { WhatsAppButton } from "@/components/WhatsAppButton";
import { SAMPLE_PRICING } from "@/config/pricing";
import { categoryBySlug } from "@/data/categories";
import { getProductPrice } from "@/data/prices";
import { products, productBySlug } from "@/data/products";
import { site } from "@/data/site";
import { productJsonLd } from "@/lib/jsonld";
import { getPriceBreakdown } from "@/lib/pricing";
import { buildMetadata } from "@/lib/seo";
import { generalWhatsAppLink, productWhatsAppLink, telLink } from "@/lib/whatsapp";

type PageProps = {
  params: Promise<{ slug: string }>;
};

export const dynamicParams = false;

export function generateStaticParams() {
  return products.map((product) => ({ slug: product.slug }));
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { slug } = await params;
  const product = productBySlug[slug];
  if (!product) return { title: "Product not found" };

  const rawPrice = getProductPrice(product.slug);
  const finalPrice = SAMPLE_PRICING || !rawPrice ? null : getPriceBreakdown(rawPrice);
  const description = [
    product.description,
    finalPrice
      ? `MRP ${finalPrice.mrpLabel}, LRK price ${finalPrice.priceLabel}${
          finalPrice.hasDiscount ? ` (${finalPrice.discountPercent}% off)` : ""
        }.`
      : null,
    "Enquire on WhatsApp with LRK Acupressure Healthcare Systems, Ramkoti, Hyderabad. Single piece or bulk.",
  ]
    .filter(Boolean)
    .join(" ");

  return buildMetadata({
    title: `${product.name}${product.code ? ` — Code ${product.code}` : ""}`,
    description,
    path: `/products/${product.slug}/`,
    image: product.image,
  });
}

export default async function ProductPage({ params }: PageProps) {
  const { slug } = await params;
  const product = productBySlug[slug];
  if (!product) notFound();

  const category = categoryBySlug[product.category];
  if (!category) notFound();

  const rawPrice = getProductPrice(product.slug);
  const price = rawPrice ? getPriceBreakdown(rawPrice) : null;

  const categoryHref = `/categories/${category.slug}/`;
  const primaryPhone = site.phones[0];
  const secondaryPhone = site.phones[1];

  const sameCategory = products.filter(
    (p) => p.category === product.category && p.slug !== product.slug,
  );
  const fallback = products.filter(
    (p) =>
      p.slug !== product.slug &&
      p.category !== product.category &&
      p.featured &&
      !sameCategory.some((s) => s.slug === p.slug),
  );
  const related = [...sameCategory, ...fallback].slice(0, 4);

  return (
    <>
      {/* Breadcrumb strip */}
      <div className="border-b border-line bg-ivory-50">
        <div className="container-lrk py-4">
          <Breadcrumbs
            items={[
              { name: "Product Catalogue", href: "/catalogue/" },
              { name: category.name, href: categoryHref },
              { name: product.name, href: `/products/${product.slug}/` },
            ]}
          />
        </div>
      </div>

      <section className="bg-paper pb-16 pt-8 lg:pb-20 lg:pt-10">
        <div className="container-lrk">
          <div className="grid gap-10 lg:grid-cols-12 lg:gap-12">
            {/* Product image */}
            <div className="lg:col-span-6">
              <div className="lg:sticky lg:top-28">
                <div className="relative overflow-hidden rounded-[2rem] border border-line bg-card shadow-soft">
                  <div className="media-frame relative aspect-[4/3]">
                    <Image
                      src={product.image}
                      alt={product.imageAlt}
                      fill
                      priority
                      unoptimized
                      sizes="(min-width:1024px) 48vw, 100vw"
                      className="object-contain p-3 sm:p-5"
                    />
                    <span className="absolute left-4 top-4 rounded-full border border-line/80 bg-ivory-50/92 px-3 py-1.5 font-display text-[0.66rem] font-extrabold uppercase tracking-[0.16em] text-forest-900 backdrop-blur sm:left-5 sm:top-5">
                      {product.code ? `Catalogue code ${product.code}` : "Catalogue item"}
                    </span>
                    <span className="absolute right-4 top-4 rounded-full bg-forest-900/90 px-3 py-1.5 font-display text-[0.64rem] font-extrabold uppercase tracking-[0.16em] text-gold-300 backdrop-blur sm:right-5 sm:top-5">
                      {price
                        ? price.hasDiscount
                          ? `${price.discountPercent}% off`
                          : "MRP price"
                        : "Price on Request"}
                    </span>
                  </div>
                  <div className="flex flex-wrap items-center justify-between gap-2 border-t border-line px-5 py-4 text-[0.78rem] text-ink-500 sm:px-6">
                    <span className="inline-flex items-center gap-2">
                      <Check className="h-3.5 w-3.5 text-emerald-700" aria-hidden="true" />
                      Real LRK catalogue photograph
                    </span>
                    <span className="font-medium text-ink-600">{category.name}</span>
                  </div>
                </div>

                <div className="mt-4 grid gap-3 sm:grid-cols-2">
                  <div className="flex items-start gap-3 rounded-2xl border border-line bg-card px-4 py-3.5">
                    <ShieldCheck className="mt-0.5 h-4.5 w-4.5 shrink-0 text-gold-700" aria-hidden="true" />
                    <div>
                      <p className="font-display text-[0.82rem] font-bold text-forest-900">
                        Single piece or bulk
                      </p>
                      <p className="mt-0.5 text-[0.78rem] leading-relaxed text-ink-500">
                        Retail and wholesale quantities both available.
                      </p>
                    </div>
                  </div>
                  <div className="flex items-start gap-3 rounded-2xl border border-line bg-card px-4 py-3.5">
                    <Truck className="mt-0.5 h-4.5 w-4.5 shrink-0 text-gold-700" aria-hidden="true" />
                    <div>
                      <p className="font-display text-[0.82rem] font-bold text-forest-900">
                        Hyderabad online orders
                      </p>
                      <p className="mt-0.5 text-[0.78rem] leading-relaxed text-ink-500">
                        Online orders currently within Hyderabad city only.
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Product details */}
            <div className="lg:col-span-6">
              <Link
                href={categoryHref}
                className="eyebrow eyebrow-plain text-[0.66rem] transition-colors hover:text-forest-900"
              >
                {category.name}
              </Link>
              <h1 className="mt-3.5 font-display text-[clamp(1.9rem,3.3vw,2.85rem)] font-bold leading-[1.06] tracking-[-0.03em] text-forest-900">
                {product.name}
              </h1>

              <div className="mt-4 flex flex-wrap items-center gap-2">
                {product.code && (
                  <span className="rounded-full border border-line-strong bg-ivory-50 px-3 py-1 text-[0.76rem] font-semibold text-ink-700">
                    Code: {product.code}
                  </span>
                )}
                <span className="rounded-full border border-line bg-ivory-50 px-3 py-1 text-[0.76rem] font-medium text-ink-600">
                  {product.type}
                </span>
                <span className="rounded-full border border-sage-200 bg-sage-50 px-3 py-1 text-[0.76rem] font-medium text-emerald-700">
                  {site.businessTypeList.join(" · ")}
                </span>
              </div>

              <p className="lede mt-5">{product.description}</p>

              {/* Price panel */}
              <div className="mt-7 rounded-[1.6rem] border border-gold-400/60 bg-gradient-to-br from-gold-100/70 via-ivory-50 to-ivory-50 p-5 shadow-card sm:p-6">
                <div className="flex flex-wrap items-start justify-between gap-4">
                  {price ? (
                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-2">
                        <p className="eyebrow eyebrow-plain text-[0.62rem]">LRK giving price</p>
                        {SAMPLE_PRICING && (
                          <span className="rounded-full border border-gold-500/50 bg-ivory-50 px-2.5 py-0.5 font-display text-[0.58rem] font-extrabold uppercase tracking-[0.14em] text-gold-700">
                            Sample price
                          </span>
                        )}
                      </div>
                      <div className="mt-2.5 flex flex-wrap items-end gap-x-3 gap-y-1.5">
                        <p className="font-display text-[2.15rem] font-extrabold leading-none tracking-[-0.035em] text-forest-900">
                          {price.priceLabel}
                        </p>
                        {price.hasDiscount && (
                          <p className="text-[0.92rem] font-medium text-ink-600">
                            MRP{" "}
                            <span className="line-through decoration-ink-400/80">
                              {price.mrpLabel}
                            </span>
                          </p>
                        )}
                        {price.hasDiscount && (
                          <span className="rounded-full bg-forest-900 px-2.5 py-1 font-display text-[0.64rem] font-extrabold uppercase tracking-[0.12em] text-gold-300">
                            {price.discountPercent}% off
                          </span>
                        )}
                      </div>
                      {price.hasDiscount && (
                        <p className="mt-2 text-[0.88rem] font-bold text-emerald-800">
                          You save {price.discountAmountLabel} on this product
                        </p>
                      )}
                      <p className="mt-2 max-w-md text-[0.86rem] leading-relaxed text-ink-600">
                        {SAMPLE_PRICING
                          ? "Sample price shown only to preview the MRP and discount layout. Final prices, availability and bulk rates will be confirmed by our team before launch."
                          : "MRP compared with LRK’s current giving price. Availability and bulk or quantity pricing are confirmed by our team when you enquire — no payment is collected on this website."}
                      </p>
                    </div>
                  ) : (
                    <div>
                      <p className="eyebrow eyebrow-plain text-[0.62rem]">Price</p>
                      <p className="mt-1.5 font-display text-[1.65rem] font-extrabold tracking-[-0.03em] text-forest-900">
                        Price on Request
                      </p>
                      <p className="mt-1.5 max-w-md text-[0.86rem] leading-relaxed text-ink-600">
                        Prices depend on the model, quantity and current availability. Our team
                        confirms the latest price when you enquire — no payment is collected on this
                        website.
                      </p>
                    </div>
                  )}
                  <span className="rounded-full border border-line bg-ivory-50 px-3 py-1.5 font-display text-[0.62rem] font-extrabold uppercase tracking-[0.14em] text-gold-700">
                    No online payment
                  </span>
                </div>

                <div className="mt-5 flex flex-col gap-2.5 sm:flex-row">
                  <WhatsAppButton
                    href={productWhatsAppLink(product)}
                    variant="whatsapp"
                    size="lg"
                    className="sm:flex-1"
                  >
                    Enquire on WhatsApp
                  </WhatsAppButton>
                  <a href={telLink(primaryPhone.tel)} className="btn btn-outline-dark btn-lg">
                    <Phone className="h-4 w-4 text-gold-700" aria-hidden="true" />
                    Call to enquire
                  </a>
                </div>

                <a
                  href="#enquiry"
                  className="mt-4 inline-flex items-center gap-2 rounded-full font-display text-[0.82rem] font-bold text-emerald-800 transition-colors hover:text-forest-900"
                >
                  Prefer a form? Send a product enquiry
                  <ArrowDown className="h-3.5 w-3.5" aria-hidden="true" />
                </a>
              </div>

              {/* Product facts */}
              <div className="mt-7">
                <h2 className="font-display text-[0.72rem] font-extrabold uppercase tracking-[0.2em] text-gold-700">
                  Product details
                </h2>
                {product.details && product.details.length > 0 && (
                  <ul className="mt-3.5 grid gap-2 sm:grid-cols-2">
                    {product.details.map((detail) => (
                      <li key={detail} className="flex items-start gap-2 text-[0.88rem] text-ink-700">
                        <Check className="mt-0.5 h-3.5 w-3.5 shrink-0 text-emerald-700" aria-hidden="true" />
                        {detail}
                      </li>
                    ))}
                  </ul>
                )}

                <dl className="mt-5 overflow-hidden rounded-2xl border border-line bg-card text-[0.86rem]">
                  {[
                    {
                      label: "Category",
                      value: (
                        <Link
                          href={categoryHref}
                          className="inline-flex items-center gap-1 font-semibold text-emerald-800 underline decoration-gold-400 decoration-2 underline-offset-4 hover:text-forest-900"
                        >
                          {category.name}
                          <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                        </Link>
                      ),
                    },
                    { label: "Product type", value: product.type },
                    {
                      label: "Catalogue code",
                      value: product.code ?? "Not listed in the catalogue",
                    },
                    { label: "Availability", value: "Confirmed on enquiry" },
                    {
                      label: "Delivery",
                      value: "Online orders within Hyderabad city only",
                    },
                    { label: "Cash on Delivery", value: "Not available" },
                  ].map((row, index) => (
                    <div
                      key={row.label}
                      className={`flex flex-col gap-1 px-4 py-3 sm:flex-row sm:items-center sm:gap-4 sm:px-5 ${
                        index > 0 ? "border-t border-line/80" : ""
                      }`}
                    >
                      <dt className="w-40 shrink-0 font-display text-[0.78rem] font-bold text-ink-500">
                        {row.label}
                      </dt>
                      <dd className="text-ink-800">{row.value}</dd>
                    </div>
                  ))}
                </dl>

                <p className="mt-4 text-[0.8rem] leading-relaxed text-ink-500">
                  Product photographs and catalogue references are provided for identification. Please
                  confirm the exact model, size and pack contents with our team when enquiring.
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Enquiry section */}
      <section id="enquiry" className="section bg-ivory-50 py-16 sm:py-20">
        <div className="container-lrk">
          <div className="grid gap-10 lg:grid-cols-12 lg:gap-12">
            <div className="lg:col-span-5">
              <p className="eyebrow">Enquire about this product</p>
              <h2 className="title-lg mt-4 text-forest-900">
                Confirm price &amp;{" "}
                <span className="serif-accent text-emerald-700">availability.</span>
              </h2>
              <p className="lede mt-5 max-w-lg">
                Mention <strong className="font-semibold text-forest-900">{product.name}</strong>
                {product.code ? (
                  <>
                    {" "}
                    (code <strong className="font-semibold text-forest-900">{product.code}</strong>)
                  </>
                ) : null}{" "}
                and the quantity you need. If you are in Hyderabad and want an online order, include
                your delivery PIN code.
              </p>

              <ul className="mt-8 space-y-4">
                <li className="flex items-start gap-4">
                  <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full border border-gold-400/50 bg-gold-100/60 text-emerald-800">
                    <Phone className="h-[1.15rem] w-[1.15rem]" aria-hidden="true" />
                  </span>
                  <div>
                    <p className="font-display text-[0.72rem] font-extrabold uppercase tracking-[0.18em] text-gold-700">
                      Call or WhatsApp
                    </p>
                    <p className="mt-1 flex flex-wrap gap-x-4 gap-y-1 text-[0.92rem] text-ink-700">
                      {[primaryPhone, secondaryPhone].map((phone) => (
                        <a
                          key={phone.tel}
                          href={telLink(phone.tel)}
                          className="font-medium text-forest-900 underline decoration-gold-400/70 decoration-2 underline-offset-4 hover:text-emerald-700"
                        >
                          {phone.label}
                        </a>
                      ))}
                    </p>
                    <p className="mt-1 text-[0.8rem] text-ink-500">
                      Store hours {site.hours.display} · call to confirm operating days.
                    </p>
                  </div>
                </li>
                <li className="flex items-start gap-4">
                  <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full border border-gold-400/50 bg-gold-100/60 text-emerald-800">
                    <Mail className="h-[1.15rem] w-[1.15rem]" aria-hidden="true" />
                  </span>
                  <div>
                    <p className="font-display text-[0.72rem] font-extrabold uppercase tracking-[0.18em] text-gold-700">
                      Email
                    </p>
                    <a
                      href={`mailto:${site.email}?subject=${encodeURIComponent(
                        `Enquiry: ${product.name}${product.code ? ` (${product.code})` : ""}`,
                      )}`}
                      className="mt-1 inline-block break-all text-[0.92rem] font-medium text-forest-900 underline decoration-gold-400/70 decoration-2 underline-offset-4 hover:text-emerald-700"
                    >
                      {site.email}
                    </a>
                  </div>
                </li>
                <li className="flex items-start gap-4">
                  <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full border border-gold-400/50 bg-gold-100/60 text-emerald-800">
                    <MapPin className="h-[1.15rem] w-[1.15rem]" aria-hidden="true" />
                  </span>
                  <div>
                    <p className="font-display text-[0.72rem] font-extrabold uppercase tracking-[0.18em] text-gold-700">
                      Visit the store
                    </p>
                    <p className="mt-1 text-[0.92rem] leading-relaxed text-ink-700">
                      {site.address.line1}, {site.address.line2}, {site.address.locality},{" "}
                      {site.address.city} {site.address.postalCode}
                    </p>
                  </div>
                </li>
              </ul>

              <div className="mt-7 flex items-start gap-3 rounded-2xl border border-line bg-card px-4 py-3.5 text-[0.84rem] leading-relaxed text-ink-600">
                <Clock className="mt-0.5 h-4 w-4 shrink-0 text-gold-700" aria-hidden="true" />
                <p>
                  Our team usually responds during store hours ({site.hours.display}). Online
                  ordering is not live yet — we confirm price, availability and delivery personally
                  before anything is paid.
                </p>
              </div>
            </div>

            <div className="lg:col-span-7">
              <EnquiryForm
                product={{ name: product.name, code: product.code }}
                formId={`product-enquiry-${product.slug}`}
                title={`Enquire about ${product.name}`}
                description="Share your name, phone number and the quantity you need. On the next step you can open WhatsApp with your message ready to review and send yourself."
              />
            </div>
          </div>
        </div>
      </section>

      {/* Related products */}
      {related.length > 0 && (
        <section className="section bg-paper pt-16 sm:pt-20" aria-labelledby="related-heading">
          <div className="container-lrk">
            <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
              <div>
                <p className="eyebrow">Keep browsing</p>
                <h2 id="related-heading" className="title-md mt-3 text-forest-900">
                  More from the catalogue
                </h2>
              </div>
              <Link href={categoryHref} className="btn btn-outline-dark btn-sm group">
                All {category.name}
                <ArrowRight
                  className="h-3.5 w-3.5 transition-transform duration-300 group-hover:translate-x-1"
                  aria-hidden="true"
                />
              </Link>
            </div>
            <div className="mt-8 grid grid-cols-1 gap-4 min-[460px]:grid-cols-2 sm:gap-5 lg:grid-cols-4">
              {related.map((item) => (
                <ProductCard key={item.slug} product={item} />
              ))}
            </div>
          </div>
        </section>
      )}

      <div className="bg-paper pb-20 pt-4 lg:pb-24">
        <CtaBand
          eyebrow="Prefer to talk it through?"
          title={
            <>
              Send us the product code — we’ll do the{" "}
              <span className="serif-accent text-gold-300">rest.</span>
            </>
          }
          description="Message our team on WhatsApp for the current price and availability of this product, or ask about alternatives in the same range."
        >
          <WhatsAppButton href={productWhatsAppLink(product)} variant="gold" size="lg">
            Enquire on WhatsApp
          </WhatsAppButton>
          <WhatsAppButton href={generalWhatsAppLink()} variant="outline-light" size="lg">
            Ask a general question
          </WhatsAppButton>
        </CtaBand>
      </div>

      <JsonLd data={productJsonLd(product)} />
    </>
  );
}
