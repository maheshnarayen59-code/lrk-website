import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import {
  ArrowRight,
  ArrowUpRight,
  BadgeCheck,
  Check,
  Clock,
  MapPin,
  Package,
  Phone,
  Search,
  Store,
  Truck,
} from "lucide-react";
import { CategoryCard } from "@/components/CategoryCard";
import { CtaBand } from "@/components/CtaBand";
import { FaqAccordion } from "@/components/FaqAccordion";
import { ProductCard } from "@/components/ProductCard";
import { SectionHeading } from "@/components/SectionHeading";
import { WhatsAppButton } from "@/components/WhatsAppButton";
import { LotusMark, WhatsAppIcon } from "@/components/icons";
import { categories } from "@/data/categories";
import { homeFaqs } from "@/data/faqs";
import { heroProductSlugs, heroTileCaptions } from "@/data/products";
import { site } from "@/data/site";
import { countProductsByCategory } from "@/lib/catalogue";
import { buildMetadata } from "@/lib/seo";
import { getCatalogue } from "@/lib/store";
import { generalWhatsAppLink, telLink, wholesaleWhatsAppLink } from "@/lib/whatsapp";

export const metadata: Metadata = buildMetadata({
  title: `${site.name} | Acupressure, Sujok & Wellness Products in Hyderabad`,
  description: site.description,
  path: "/",
  absoluteTitle: true,
});

const heroTileStyles = [
  "col-span-7 row-span-7 rounded-[1.35rem] sm:rounded-[1.9rem] ring-2 ring-gold-400",
  "col-span-5 row-span-4 rounded-[1.1rem] sm:rounded-[1.6rem] ring-1 ring-gold-400/40",
  "col-span-5 row-span-3 rounded-[1.1rem] sm:rounded-[1.6rem] ring-1 ring-gold-400/40",
  "col-span-4 row-span-5 rounded-[1.1rem] sm:rounded-[1.6rem] ring-1 ring-gold-400/40",
  "col-span-4 row-span-5 rounded-[1.1rem] sm:rounded-[1.6rem] ring-1 ring-gold-400/40",
  "col-span-4 row-span-5 rounded-[1.1rem] sm:rounded-[1.6rem] ring-1 ring-gold-400/40",
];

const trustFacts = [
  {
    icon: Store,
    title: "Wholesaler, distributor & retailer",
    detail: "We are not a manufacturer — we supply the catalogue range.",
  },
  {
    icon: Package,
    title: "Single-piece & bulk orders",
    detail: "Buy one piece for home use or enquire for bulk quantities.",
  },
  {
    icon: MapPin,
    title: "Online orders within Hyderabad",
    detail: "Currently accepted within Hyderabad city only.",
  },
  {
    icon: Clock,
    title: "Store hours: 9:00 AM – 9:30 PM",
    detail: "Call to confirm operating days before visiting.",
  },
];

const buyerSegments = [
  {
    number: "01",
    title: "Retail — buy a single piece",
    copy: "Shopping for home or personal use? Choose any product from the catalogue and check the MRP and giving price shown on its listing. Single pieces are available.",
    tag: "Single-piece purchases",
  },
  {
    number: "02",
    title: "Wholesale — stock your store",
    copy: "Retailer or reseller? Share the products, catalogue codes and approximate quantities you need, and our team will confirm pricing and availability for your list.",
    tag: "Bulk quantities",
  },
  {
    number: "03",
    title: "Professionals — clinics & therapists",
    copy: "Setting up or restocking a therapy space? Source TENS units, cupping sets, acupuncture supplies, supports and more in one combined enquiry.",
    tag: "Clinic & therapy supplies",
  },
];

const orderSteps = [
  {
    number: "01",
    title: "Browse the catalogue",
    copy: "Find what you need across 15 categories and note the product name or catalogue code, plus the quantity you have in mind.",
    icon: Search,
  },
  {
    number: "02",
    title: "Share your enquiry",
    copy: "Message us on WhatsApp, call during store hours or use an enquiry form. Add your Hyderabad PIN code if you are asking about an online order.",
    icon: WhatsAppIcon,
  },
  {
    number: "03",
    title: "We confirm price & availability",
    copy: "Our team confirms availability, the price for the model and quantity you need, and any delivery charges if applicable.",
    icon: BadgeCheck,
  },
  {
    number: "04",
    title: "Receive your order",
    copy: "Confirm with our team and we arrange delivery within Hyderabad city for online orders, or you can shop in person at our Ramkoti store.",
    icon: Truck,
  },
];

export default async function HomePage() {
  const { products } = await getCatalogue();
  const productCount = products.length;
  const categoryCounts = countProductsByCategory(products, categories);
  const featuredProducts = products.filter((product) => product.featured);
  const featured = featuredProducts.slice(0, 8);

  // The owner can delete products, so missing hero picks are filled from the rest of the catalogue.
  const heroPicks = heroProductSlugs.flatMap(
    (slug) => products.find((product) => product.slug === slug) ?? [],
  );
  const heroTiles = [
    ...heroPicks,
    ...[...featuredProducts, ...products].filter(
      (product, index, all) => !heroPicks.includes(product) && all.indexOf(product) === index,
    ),
  ]
    .slice(0, heroTileStyles.length)
    .map((product) => ({
      slug: product.slug,
      product,
      caption: heroTileCaptions[product.slug] ?? product.name,
    }));

  return (
    <>
      {/* ============================== HERO ============================== */}
      <section className="grain bg-forest-rich relative isolate overflow-hidden text-ivory-50">
        {/* Decorative geometry */}
        <svg
          aria-hidden="true"
          viewBox="0 0 900 900"
          className="pointer-events-none absolute -right-64 -top-64 h-[52rem] w-[52rem] opacity-[0.16] lg:right-[-10rem] lg:h-[62rem] lg:w-[62rem]"
          fill="none"
        >
          <circle cx="450" cy="450" r="420" stroke="#D9BD79" strokeWidth="1" />
          <circle cx="450" cy="450" r="336" stroke="#D9BD79" strokeWidth="1" strokeDasharray="2 9" />
          <circle cx="450" cy="450" r="240" stroke="#D9BD79" strokeWidth="1" />
          <circle cx="450" cy="450" r="132" stroke="#D9BD79" strokeWidth="1" />
        </svg>
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -left-40 top-24 h-[30rem] w-[30rem] rounded-full bg-emerald-500/10 blur-3xl"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-gold-400/50 to-transparent"
        />

        <div className="container-lrk relative z-10 pb-20 pt-10 sm:pb-24 sm:pt-14 lg:pb-28 lg:pt-20">
          <div className="grid items-center gap-12 lg:grid-cols-12 lg:gap-10 xl:gap-16">
            {/* Copy */}
            <div className="lg:col-span-6">
              <p className="glass-pill">
                <span className="h-1.5 w-1.5 rounded-full bg-gold-400 animate-pulse-soft" />
                Product catalogue · Ramkoti, Hyderabad
              </p>

              <h1 className="mt-6 font-display text-[clamp(2.7rem,8.2vw,4.6rem)] font-bold leading-[0.98] tracking-[-0.04em] text-ivory-50 lg:text-[clamp(3.1rem,4.9vw,4.65rem)]">
                <span className="block">Explore the</span>
                <span className="serif-accent -mt-1 block pb-1 text-[1.12em] leading-[0.94] text-gold-300">
                  LRK Product
                </span>
                <span className="block">Catalogue</span>
              </h1>

              <p className="mt-6 max-w-xl text-[1rem] leading-[1.8] text-ivory-100/72 sm:text-[1.06rem]">
                Acupressure, Sujok, magnetic therapy, physiotherapy, massage and wellness products —
                supplied from our Ramkoti store in Hyderabad. Wholesale and retail, single piece or
                bulk.
              </p>

              <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:flex-wrap sm:items-center">
                <Link href="/catalogue/" className="btn btn-gold btn-lg group">
                  Browse Product Catalogue
                  <ArrowRight
                    className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-1"
                    aria-hidden="true"
                  />
                </Link>
                <WhatsAppButton href={generalWhatsAppLink()} variant="outline-light" size="lg">
                  Enquire on WhatsApp
                </WhatsAppButton>
              </div>

              <dl className="mt-10 grid max-w-lg grid-cols-3 gap-4 border-t border-ivory-100/12 pt-6 sm:gap-6">
                <div className="flex flex-col">
                  <dt className="order-2 mt-1 text-[0.68rem] font-semibold uppercase tracking-[0.16em] text-ivory-100/50">
                    Catalogue products
                  </dt>
                  <dd className="order-1 font-display text-[1.7rem] font-bold leading-none text-gold-300 sm:text-[1.9rem]">
                    {productCount}
                  </dd>
                </div>
                <div className="flex flex-col border-l border-ivory-100/12 pl-4 sm:pl-6">
                  <dt className="order-2 mt-1 text-[0.68rem] font-semibold uppercase tracking-[0.16em] text-ivory-100/50">
                    Categories
                  </dt>
                  <dd className="order-1 font-display text-[1.7rem] font-bold leading-none text-gold-300 sm:text-[1.9rem]">
                    {categories.length}
                  </dd>
                </div>
                <div className="flex flex-col border-l border-ivory-100/12 pl-4 sm:pl-6">
                  <dt className="order-2 mt-1 text-[0.68rem] font-semibold uppercase tracking-[0.16em] text-ivory-100/50">
                    Single piece or bulk
                  </dt>
                  <dd className="order-1 font-display text-[1.7rem] font-bold leading-none text-gold-300 sm:text-[1.9rem]">
                    Both
                  </dd>
                </div>
              </dl>
            </div>

            {/* Product mosaic */}
            <div className="lg:col-span-6">
              <div className="relative mx-auto w-full max-w-[33rem] lg:mr-0 lg:max-w-[35rem] xl:max-w-[38rem]">
                <div
                  aria-hidden="true"
                  className="absolute -inset-6 -z-10 rounded-[3rem] bg-gradient-to-tr from-emerald-500/20 via-transparent to-gold-400/10 blur-2xl"
                />
                <div className="grid aspect-square w-full grid-cols-12 grid-rows-12 gap-2.5 sm:gap-3.5">
                  {heroTiles.map((tile, index) => (
                    <Link
                      key={tile.slug}
                      href={`/products/${tile.slug}/`}
                      aria-label={`View ${tile.product.name}`}
                      className={`media-frame group relative overflow-hidden shadow-[0_28px_55px_-25px_rgba(0,0,0,0.65)] transition-transform duration-500 hover:z-10 hover:-translate-y-1 ${heroTileStyles[index]}`}
                    >
                      <Image
                        src={tile.product.image}
                        alt={tile.product.imageAlt}
                        fill
                        unoptimized
                        priority={index < 2}
                        sizes={
                          index === 0
                            ? "(min-width:1024px) 22vw, 55vw"
                            : "(min-width:1024px) 14vw, 30vw"
                        }
                        className={`object-contain transition-transform duration-700 ease-out group-hover:scale-[1.06] ${
                          index === 0 ? "p-3 sm:p-5" : "p-1.5 sm:p-2.5"
                        }`}
                      />
                      <span className="absolute bottom-2 left-2 right-2 flex items-center justify-between gap-1.5 sm:bottom-3 sm:left-3 sm:right-3">
                        <span
                          className={`truncate rounded-full border border-line/70 bg-ivory-50/92 font-display font-extrabold uppercase text-forest-900 backdrop-blur ${
                            index === 0
                              ? "px-2.5 py-1 text-[0.58rem] tracking-[0.16em] sm:px-3.5 sm:py-1.5 sm:text-[0.66rem]"
                              : "px-2 py-0.5 text-[0.5rem] tracking-[0.1em] sm:px-2.5 sm:py-1 sm:text-[0.58rem] sm:tracking-[0.14em]"
                          }`}
                        >
                          {tile.caption}
                        </span>
                        {index === 0 && (
                          <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-forest-900 text-gold-300 sm:h-8 sm:w-8">
                            <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                          </span>
                        )}
                      </span>
                    </Link>
                  ))}
                </div>

                <div className="pointer-events-none absolute -bottom-5 -left-3 z-20 hidden items-center gap-3 rounded-2xl border border-gold-400/50 bg-ivory-50 px-4 py-3 shadow-[0_25px_50px_-20px_rgba(0,0,0,0.6)] sm:flex lg:-left-6">
                  <span className="flex h-10 w-10 items-center justify-center rounded-full bg-forest-900 text-gold-300">
                    <LotusMark className="h-5 w-5" />
                  </span>
                  <span>
                    <span className="block font-display text-[0.78rem] font-extrabold tracking-[-0.01em] text-forest-900">
                      {productCount} products · {categories.length} categories
                    </span>
                    <span className="block text-[0.7rem] text-ink-500">
                      Real LRK catalogue photography
                    </span>
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ============================== TRUST STRIP ============================== */}
      <section aria-label="Key business facts" className="border-b border-line bg-ivory-50">
        <div className="container-lrk grid sm:grid-cols-2 lg:grid-cols-4">
          {trustFacts.map((fact) => (
            <div
              key={fact.title}
              className="flex items-start gap-3.5 border-b border-line py-5 last:border-b-0 sm:border-b-0 sm:py-6 lg:border-l lg:border-line lg:px-6 lg:first:border-l-0 lg:first:pl-0 lg:last:pr-0"
            >
              <span className="mt-0.5 flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-gold-400/50 bg-gold-100/60 text-emerald-800">
                <fact.icon className="h-[1.15rem] w-[1.15rem]" aria-hidden="true" />
              </span>
              <div>
                <p className="font-display text-[0.86rem] font-bold leading-snug tracking-[-0.01em] text-forest-900">
                  {fact.title}
                </p>
                <p className="mt-1 text-[0.78rem] leading-relaxed text-ink-500">{fact.detail}</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* ============================== CATEGORIES ============================== */}
      <section className="bg-paper section" id="categories">
        <div className="container-lrk">
          <SectionHeading
            eyebrow="The Catalogue"
            title={
              <>
                Shop by <span className="serif-accent text-emerald-700">category</span>
              </>
            }
            description="Fifteen catalogue headings covering acupressure, Sujok, magnetic therapy, acupuncture, electrotherapy, cupping, massage, physiotherapy and more. Every product page shows its catalogue code — quote it on WhatsApp for the fastest reply."
            action={
              <Link href="/catalogue/" className="btn btn-outline-dark group">
                View the full catalogue
                <ArrowRight
                  className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-1"
                  aria-hidden="true"
                />
              </Link>
            }
          />

          <div className="mt-12 grid gap-5 sm:grid-cols-2 lg:mt-14 lg:grid-cols-3 lg:gap-6">
            {categories.map((category, index) => (
              <CategoryCard
                key={category.slug}
                category={category}
                index={index}
                productCount={categoryCounts[category.slug] ?? 0}
              />
            ))}
          </div>
        </div>
      </section>

      {/* ============================== FEATURED PRODUCTS ============================== */}
      <section className="section bg-ivory-50">
        <div className="container-lrk">
          <SectionHeading
            eyebrow="Catalogue highlights"
            title={
              <>
                Featured from the <span className="serif-accent text-emerald-700">catalogue</span>
              </>
            }
            description="A handful of products from across the range, photographed from our catalogue. Every listing shows its MRP alongside LRK’s giving price, with the saving highlighted."
            action={
              <Link href="/catalogue/" className="btn btn-outline-dark group">
                Browse all {productCount} products
                <ArrowRight
                  className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-1"
                  aria-hidden="true"
                />
              </Link>
            }
          />

          <div className="mt-12 grid grid-cols-1 gap-4 min-[460px]:grid-cols-2 sm:gap-5 lg:mt-14 lg:grid-cols-4">
            {featured.map((product) => (
              <ProductCard key={product.slug} product={product} />
            ))}
          </div>

          <div className="mt-10 flex flex-col items-center justify-between gap-4 rounded-[1.5rem] border border-line bg-card px-6 py-5 sm:flex-row sm:px-8">
            <p className="max-w-2xl text-center text-[0.9rem] leading-relaxed text-ink-600 sm:text-left">
              <strong className="font-display font-bold text-forest-900">
                Looking for something specific?
              </strong>{" "}
              The online catalogue is only part of our range. Tell us the item or brand you need and
              our team will check availability at the store.
            </p>
            <WhatsAppButton
              href={generalWhatsAppLink()}
              variant="whatsapp"
              size="sm"
              className="shrink-0"
            >
              Ask on WhatsApp
            </WhatsAppButton>
          </div>
        </div>
      </section>

      {/* ============================== BUYER SEGMENTS ============================== */}
      <section className="bg-paper section">
        <div className="container-lrk">
          <div className="grid gap-12 lg:grid-cols-12 lg:gap-14">
            <div className="lg:col-span-5">
              <p className="eyebrow">Who we serve</p>
              <h2 className="title-lg mt-4 text-forest-900">
                One catalogue,
                <span className="serif-accent block text-emerald-700">three ways to buy.</span>
              </h2>
              <p className="lede mt-5 max-w-md">
                LRK Acupressure Healthcare Systems is a wholesaler, distributor and retailer serving
                homes, clinics, therapists, retailers and resellers from Ramkoti, Hyderabad — and we
                are not a manufacturer.
              </p>

              <ul className="mt-7 space-y-3">
                {[
                  "Prices confirmed personally for every enquiry",
                  "Single-piece and bulk quantities both available",
                  "Real catalogue photography and reference codes",
                ].map((item) => (
                  <li key={item} className="flex items-start gap-3 text-[0.92rem] text-ink-700">
                    <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-emerald-800 text-gold-300">
                      <Check className="h-3 w-3" aria-hidden="true" />
                    </span>
                    {item}
                  </li>
                ))}
              </ul>

              <div className="mt-9 flex flex-wrap gap-3">
                <Link href="/wholesale/" className="btn btn-primary group">
                  Wholesale enquiries
                  <ArrowRight
                    className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-1"
                    aria-hidden="true"
                  />
                </Link>
                <Link href="/about/" className="btn btn-outline-dark">
                  About LRK
                </Link>
              </div>
            </div>

            <div className="space-y-4 lg:col-span-7">
              {buyerSegments.map((segment) => (
                <article
                  key={segment.number}
                  className="group relative overflow-hidden rounded-[1.5rem] border border-line bg-card p-6 shadow-card transition-all duration-500 hover:-translate-y-1 hover:border-gold-400/80 hover:shadow-soft sm:p-7"
                >
                  <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:gap-6">
                    <span className="font-serif text-[2.6rem] font-medium italic leading-none text-gold-500/80 sm:w-20 sm:shrink-0">
                      {segment.number}
                    </span>
                    <div className="flex-1">
                      <div className="flex flex-wrap items-center gap-3">
                        <h3 className="font-display text-[1.2rem] font-bold leading-snug tracking-[-0.02em] text-forest-900 sm:text-[1.3rem]">
                          {segment.title}
                        </h3>
                      </div>
                      <p className="mt-2.5 max-w-xl text-[0.92rem] leading-relaxed text-ink-600">
                        {segment.copy}
                      </p>
                      <div className="mt-4 flex items-center justify-between gap-3">
                        <span className="rounded-full border border-line bg-ivory-100 px-3 py-1 font-display text-[0.62rem] font-extrabold uppercase tracking-[0.16em] text-gold-700">
                          {segment.tag}
                        </span>
                        <Link
                          href={
                            segment.number === "01"
                              ? "/catalogue/"
                              : segment.number === "02"
                                ? "/wholesale/"
                                : "/wholesale/#wholesale-form"
                          }
                          className="inline-flex items-center gap-1.5 font-display text-[0.78rem] font-bold text-emerald-800 transition-colors hover:text-forest-900"
                        >
                          {segment.number === "01" ? "Browse catalogue" : "Start an enquiry"}
                          <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                        </Link>
                      </div>
                    </div>
                  </div>
                </article>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* ============================== HOW TO ORDER ============================== */}
      <section id="how-to-order" className="bg-forest-950 relative isolate overflow-hidden text-ivory-50">
        <svg
          aria-hidden="true"
          viewBox="0 0 700 700"
          className="pointer-events-none absolute -bottom-56 -left-40 h-[38rem] w-[38rem] opacity-[0.12]"
          fill="none"
        >
          <circle cx="350" cy="350" r="320" stroke="#D9BD79" strokeWidth="1" />
          <circle cx="350" cy="350" r="244" stroke="#D9BD79" strokeWidth="1" strokeDasharray="2 9" />
          <circle cx="350" cy="350" r="160" stroke="#D9BD79" strokeWidth="1" />
        </svg>
        <div className="container-lrk relative z-10 section">
          <div className="max-w-2xl">
            <p className="eyebrow eyebrow-light">Enquiry-first ordering</p>
            <h2 className="title-lg mt-4 text-ivory-50">
              From catalogue to doorstep, in{" "}
              <span className="serif-accent text-gold-300">four clear steps.</span>
            </h2>
            <p className="lede mt-5 text-ivory-100/65">
              Online checkout is not live on this website yet. Every order is confirmed personally
              by our team, so you know the exact price, model and delivery arrangement before you
              commit.
            </p>
          </div>

          <ol className="mt-14 grid gap-x-6 gap-y-10 sm:grid-cols-2 lg:grid-cols-4">
            {orderSteps.map((step) => (
              <li key={step.number} className="relative border-t border-ivory-100/15 pt-6">
                <span
                  aria-hidden="true"
                  className="absolute -top-px left-0 h-px w-12 bg-gold-400"
                />
                <div className="flex items-center justify-between gap-3">
                  <span className="font-serif text-[2.2rem] font-medium italic leading-none text-gold-400">
                    {step.number}
                  </span>
                  <span className="flex h-11 w-11 items-center justify-center rounded-full border border-ivory-100/15 bg-ivory-100/[0.05] text-gold-300">
                    <step.icon className="h-5 w-5" aria-hidden="true" />
                  </span>
                </div>
                <h3 className="mt-5 font-display text-[1.08rem] font-bold leading-snug tracking-[-0.015em] text-ivory-50">
                  {step.title}
                </h3>
                <p className="mt-2.5 text-[0.88rem] leading-relaxed text-ivory-100/60">
                  {step.copy}
                </p>
              </li>
            ))}
          </ol>

          <div className="mt-14 flex flex-col gap-4 rounded-[1.5rem] border border-ivory-100/12 bg-ivory-100/[0.04] px-6 py-5 backdrop-blur-sm sm:flex-row sm:items-center sm:justify-between">
            <p className="max-w-xl text-[0.9rem] leading-relaxed text-ivory-100/70">
              <span className="font-semibold text-gold-300">A note on payments:</span> no payment is
              collected on this website, and Cash on Delivery is not available. Our team explains the
              accepted payment method when confirming your order.
            </p>
            <div className="flex flex-wrap gap-3">
              <Link href="/catalogue/" className="btn btn-gold btn-sm">
                Start browsing
                <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
              </Link>
              <a href={telLink(site.phones[0].tel)} className="btn btn-outline-light btn-sm">
                <Phone className="h-3.5 w-3.5" aria-hidden="true" />
                {site.phones[0].label}
              </a>
            </div>
          </div>
        </div>
      </section>

      {/* ============================== STORE VISIT ============================== */}
      <section className="bg-paper section" id="visit-store">
        <div className="container-lrk">
          <div className="grid items-center gap-12 lg:grid-cols-12 lg:gap-16">
            <div className="lg:col-span-6">
              <div className="relative">
                <div
                  aria-hidden="true"
                  className="absolute -bottom-4 -left-4 h-full w-full rounded-[2rem] border border-gold-400/70 sm:-bottom-5 sm:-left-5"
                />
                <div className="relative overflow-hidden rounded-[2rem] border border-line bg-card shadow-lift">
                  <div className="relative aspect-[4/3]">
                    <Image
                      src="/images/store/lrk-store.jpg"
                      alt="LRK Acupressure Healthcare Systems storefront at Ramkoti X Road, Hyderabad"
                      fill
                      unoptimized
                      sizes="(min-width:1024px) 46vw, 100vw"
                      className="object-cover"
                    />
                    <div
                      aria-hidden="true"
                      className="absolute inset-0 bg-gradient-to-t from-forest-950/60 via-transparent to-transparent"
                    />
                    <div className="absolute bottom-4 left-4 right-4 flex flex-wrap items-end justify-between gap-3">
                      <span className="inline-flex items-center gap-2 rounded-full border border-ivory-100/20 bg-forest-950/70 px-3.5 py-2 font-display text-[0.68rem] font-bold uppercase tracking-[0.16em] text-gold-200 backdrop-blur">
                        <MapPin className="h-3.5 w-3.5" aria-hidden="true" />
                        Ramkoti X Road, Hyderabad
                      </span>
                      <span className="rounded-full bg-gold-400 px-3.5 py-2 font-display text-[0.64rem] font-extrabold uppercase tracking-[0.16em] text-forest-950">
                        Visit us in store
                      </span>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            <div className="lg:col-span-6">
              <p className="eyebrow">Visit the store</p>
              <h2 className="title-lg mt-4 text-forest-900">
                See the range in person at{" "}
                <span className="serif-accent text-emerald-700">Ramkoti X Road.</span>
              </h2>
              <p className="lede mt-5 max-w-xl">
                Our store sits opposite Majestic Cafe at Ramkoti X Road, King Koti. Drop in during
                opening hours to browse the products in person, or call ahead to check that a
                specific item is on the shelf.
              </p>

              <ul className="mt-8 space-y-4">
                <li className="flex items-start gap-4">
                  <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full border border-gold-400/50 bg-gold-100/60 text-emerald-800">
                    <MapPin className="h-[1.15rem] w-[1.15rem]" aria-hidden="true" />
                  </span>
                  <div>
                    <p className="font-display text-[0.72rem] font-extrabold uppercase tracking-[0.18em] text-gold-700">
                      Address
                    </p>
                    <p className="mt-1 text-[0.94rem] leading-relaxed text-ink-700">
                      {site.address.line1}, {site.address.line2}, {site.address.locality},{" "}
                      {site.address.city}, {site.address.region} {site.address.postalCode}
                    </p>
                  </div>
                </li>
                <li className="flex items-start gap-4">
                  <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full border border-gold-400/50 bg-gold-100/60 text-emerald-800">
                    <Clock className="h-[1.15rem] w-[1.15rem]" aria-hidden="true" />
                  </span>
                  <div>
                    <p className="font-display text-[0.72rem] font-extrabold uppercase tracking-[0.18em] text-gold-700">
                      Store hours
                    </p>
                    <p className="mt-1 text-[0.94rem] leading-relaxed text-ink-700">
                      {site.hours.display}
                      <span className="block text-[0.84rem] text-ink-500">
                        Operating days are being confirmed — please call before you visit.
                      </span>
                    </p>
                  </div>
                </li>
                <li className="flex items-start gap-4">
                  <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full border border-gold-400/50 bg-gold-100/60 text-emerald-800">
                    <Phone className="h-[1.15rem] w-[1.15rem]" aria-hidden="true" />
                  </span>
                  <div>
                    <p className="font-display text-[0.72rem] font-extrabold uppercase tracking-[0.18em] text-gold-700">
                      Call the store
                    </p>
                    <p className="mt-1 flex flex-wrap gap-x-4 gap-y-1 text-[0.94rem] leading-relaxed text-ink-700">
                      {site.phones.map((phone) => (
                        <a
                          key={phone.tel}
                          href={telLink(phone.tel)}
                          className="rounded-sm font-medium text-forest-900 underline decoration-gold-400/70 decoration-2 underline-offset-4 transition-colors hover:text-emerald-700"
                        >
                          {phone.label}
                        </a>
                      ))}
                    </p>
                  </div>
                </li>
              </ul>

              <div className="mt-9 flex flex-wrap gap-3">
                <a
                  href={site.directionsUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn btn-primary group"
                >
                  <MapPin className="h-4 w-4" aria-hidden="true" />
                  Get directions
                  <ArrowUpRight
                    className="h-4 w-4 transition-transform duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5"
                    aria-hidden="true"
                  />
                </a>
                <WhatsAppButton
                  href={buildMapHelpLink()}
                  variant="outline-dark"
                  ariaLabel="Ask for store directions on WhatsApp"
                >
                  Ask for directions
                </WhatsAppButton>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ============================== FAQ ============================== */}
      <section className="section bg-ivory-50" id="faq">
        <div className="container-lrk">
          <div className="grid gap-10 lg:grid-cols-12 lg:gap-14">
            <div className="lg:col-span-4">
              <p className="eyebrow">Good to know</p>
              <h2 className="title-lg mt-4 text-forest-900">
                Questions,{" "}
                <span className="serif-accent text-emerald-700">answered.</span>
              </h2>
              <p className="lede mt-5">
                Straight answers about ordering, pricing, delivery and visiting the store. For
                anything else, our team is one message away.
              </p>
              <div className="mt-7 flex flex-col items-start gap-3">
                <WhatsAppButton href={generalWhatsAppLink()} variant="whatsapp" size="sm">
                  Ask on WhatsApp
                </WhatsAppButton>
                <Link
                  href="/contact/"
                  className="inline-flex items-center gap-1.5 font-display text-[0.82rem] font-bold text-emerald-800 transition-colors hover:text-forest-900"
                >
                  Or send us an enquiry
                  <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                </Link>
              </div>
            </div>
            <div className="lg:col-span-8">
              <FaqAccordion faqs={homeFaqs} name="home-faq" />
            </div>
          </div>
        </div>
      </section>

      {/* ============================== WHOLESALE CTA ============================== */}
      <div className="bg-ivory-50 pb-20 pt-4 lg:pb-24">
        <CtaBand
          eyebrow="Wholesale & professional buyers"
          title={
            <>
              Buying for a store, clinic or{" "}
              <span className="serif-accent text-gold-300">reselling business?</span>
            </>
          }
          description="Send us your product list, catalogue codes and approximate quantities. Our team will confirm availability and share pricing for your requirement on WhatsApp or email."
        >
          <Link href="/wholesale/" className="btn btn-gold btn-lg group">
            Explore wholesale enquiries
            <ArrowRight
              className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-1"
              aria-hidden="true"
            />
          </Link>
          <WhatsAppButton href={wholesaleWhatsAppLink()} variant="outline-light" size="lg">
            Bulk enquiry on WhatsApp
          </WhatsAppButton>
        </CtaBand>
      </div>
    </>
  );
}

/** Opening WhatsApp message for store directions. */
function buildMapHelpLink(): string {
  // Uses the shared builder with a custom message; kept local since it is home-page specific.
  return `https://wa.me/${site.phones[0].whatsapp}?text=${encodeURIComponent(
    "Hello LRK, I would like to visit your store. Please share the location details or directions.",
  )}`;
}
