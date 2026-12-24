import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import {
  ArrowRight,
  ArrowUpRight,
  Check,
  Clock,
  MapPin,
  Package,
  ShieldCheck,
  Store,
  Users,
} from "lucide-react";
import { CtaBand } from "@/components/CtaBand";
import { PageHero } from "@/components/PageHero";
import { WhatsAppButton } from "@/components/WhatsAppButton";
import { categories } from "@/data/categories";
import { site } from "@/data/site";
import { buildMetadata } from "@/lib/seo";
import { generalWhatsAppLink, wholesaleWhatsAppLink } from "@/lib/whatsapp";

export const metadata: Metadata = buildMetadata({
  title: "About LRK — Wholesaler, Distributor & Retailer in Hyderabad",
  description:
    "Learn about LRK Acupressure Healthcare Systems at Ramkoti X Road, Hyderabad: a wholesaler, distributor and retailer of acupressure, Sujok, magnetic therapy, physiotherapy and wellness products — not a manufacturer. Single-piece and bulk orders available.",
  path: "/about/",
});

const glanceFacts = [
  {
    label: "Business type",
    value: "Wholesaler, distributor and retailer",
    note: "LRK is not a manufacturer.",
    icon: Store,
  },
  {
    label: "Order options",
    value: "Single piece or bulk",
    note: "Retail and wholesale purchases are both available.",
    icon: Package,
  },
  {
    label: "Online orders",
    value: "Hyderabad city only",
    note: "Online orders are currently accepted within Hyderabad city only.",
    icon: MapPin,
  },
  {
    label: "Store hours",
    value: "9:00 AM – 9:30 PM",
    note: "Operating days are being confirmed — please call before visiting.",
    icon: Clock,
  },
  {
    label: "Cash on Delivery",
    value: "Not available",
    note: "Online checkout is not live yet; no payment is collected on this website.",
    icon: ShieldCheck,
  },
  {
    label: "Store address",
    value: "Ramkoti X Road, King Koti",
    note: "S. No. 4-2-1061/1C, opposite Majestic Cafe, Hyderabad 500001.",
    icon: MapPin,
  },
];

const principles = [
  {
    title: "Catalogue-first, not sales-first",
    copy: "Every product on this website is presented with its real catalogue photograph and reference code where available, so you can identify exactly what you need before enquiring.",
  },
  {
    title: "Prices shown up front",
    copy: "Every listed product shows an MRP alongside LRK’s giving price, with the saving highlighted. Bulk or quantity pricing and availability are confirmed by our team before you commit — nothing is charged on this website.",
  },
  {
    title: "Honest about what we are",
    copy: "We are a wholesaler, distributor and retailer, not a manufacturer. We describe products factually and do not publish medical claims, reviews we haven't earned or certifications we haven't verified.",
  },
  {
    title: "Clear local delivery",
    copy: "Online orders are accepted within Hyderabad city only, and Cash on Delivery is not available. We would rather be clear about that up front than promise something we cannot deliver.",
  },
];

export default function AboutPage() {
  return (
    <>
      <PageHero
        eyebrow="About LRK"
        title={
          <>
            A Hyderabad product house for acupressure &amp;{" "}
            <span className="serif-accent text-gold-300">wellness.</span>
          </>
        }
        description="LRK Acupressure Healthcare Systems is a wholesaler, distributor and retailer of acupressure, Sujok, magnetic therapy, physiotherapy, massage and wellness products — based at Ramkoti X Road, King Koti, Hyderabad."
        breadcrumbs={[{ name: "About LRK", href: "/about/" }]}
      >
        <Link href="/catalogue/" className="btn btn-gold group">
          Browse Product Catalogue
          <ArrowRight
            className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-1"
            aria-hidden="true"
          />
        </Link>
        <WhatsAppButton href={generalWhatsAppLink()} variant="outline-light">
          Enquire on WhatsApp
        </WhatsAppButton>
      </PageHero>

      {/* ============================== STORY ============================== */}
      <section className="section bg-paper">
        <div className="container-lrk">
          <div className="grid items-center gap-12 lg:grid-cols-12 lg:gap-16">
            <div className="lg:col-span-6">
              <p className="eyebrow">Who we are</p>
              <h2 className="title-lg mt-4 text-forest-900">
                Your local source for the{" "}
                <span className="serif-accent text-emerald-700">catalogue range.</span>
              </h2>
              <div className="prose-lrk mt-6 max-w-xl">
                <p>
                  LRK Acupressure Healthcare Systems is a wholesaler, distributor and retailer of
                  acupressure, Sujok, magnetic therapy, acupuncture, electrotherapy, physiotherapy,
                  cupping, massage, yoga and wellness products, located at Ramkoti X Road in
                  Hyderabad.
                </p>
                <p>
                  We are not a manufacturer. Our role is to make the catalogue range available to
                  homes, clinics, therapists, retailers and resellers — one piece at a time or in
                  bulk — and to help you identify the right item from the range before you buy.
                </p>
                <p>
                  Each product listing shows the MRP alongside LRK’s giving price. For bulk
                  quantities, current availability and delivery details, our team confirms
                  everything with you personally before you decide. Nothing is charged on this
                  website.
                </p>
              </div>

              <ul className="mt-8 grid gap-3 sm:grid-cols-2">
                {[
                  "Wholesale, distribution & retail",
                  "Single-piece and bulk orders",
                  "15 catalogue categories",
                  "Real catalogue photography",
                  "Walk-in store in Ramkoti",
                  "No online payment collected",
                ].map((item) => (
                  <li key={item} className="flex items-start gap-2.5 text-[0.9rem] text-ink-700">
                    <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-emerald-800 text-gold-300">
                      <Check className="h-3 w-3" aria-hidden="true" />
                    </span>
                    {item}
                  </li>
                ))}
              </ul>
            </div>

            <div className="lg:col-span-6">
              <div className="relative">
                <div
                  aria-hidden="true"
                  className="absolute -right-4 -top-4 h-full w-full rounded-[2rem] border border-gold-400/70 sm:-right-5 sm:-top-5"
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
                      className="absolute inset-0 bg-gradient-to-t from-forest-950/70 via-transparent to-transparent"
                    />
                    <div className="absolute inset-x-4 bottom-4 flex flex-wrap items-end justify-between gap-3">
                      <div>
                        <p className="font-display text-[0.62rem] font-extrabold uppercase tracking-[0.2em] text-gold-300">
                          Our store
                        </p>
                        <p className="mt-1 font-display text-[1.05rem] font-bold text-ivory-50">
                          Ramkoti X Road, King Koti
                        </p>
                      </div>
                      <span className="rounded-full border border-ivory-100/20 bg-forest-950/60 px-3 py-1.5 font-display text-[0.62rem] font-bold uppercase tracking-[0.14em] text-gold-200 backdrop-blur">
                        Open {site.hours.display}
                      </span>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ============================== AT A GLANCE ============================== */}
      <section className="section bg-ivory-50 py-16 sm:py-20">
        <div className="container-lrk">
          <div className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
            <div className="max-w-2xl">
              <p className="eyebrow">At a glance</p>
              <h2 className="title-lg mt-4 text-forest-900">
                The facts, <span className="serif-accent text-emerald-700">without the fine print.</span>
              </h2>
            </div>
            <p className="max-w-sm text-[0.86rem] leading-relaxed text-ink-500 md:text-right">
              Everything on this page is owner-confirmed business information. Our policies are
              published at the bottom of every page, and online checkout is not live yet.
            </p>
          </div>

          <dl className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {glanceFacts.map((fact) => (
              <div
                key={fact.label}
                className="rounded-[1.5rem] border border-line bg-card p-5 shadow-card sm:p-6"
              >
                <div className="flex items-center gap-2.5">
                  <span className="flex h-9 w-9 items-center justify-center rounded-full border border-gold-400/50 bg-gold-100/60 text-emerald-800">
                    <fact.icon className="h-4 w-4" aria-hidden="true" />
                  </span>
                  <dt className="font-display text-[0.68rem] font-extrabold uppercase tracking-[0.2em] text-gold-700">
                    {fact.label}
                  </dt>
                </div>
                <dd className="mt-3.5">
                  <span className="block font-display text-[1.12rem] font-bold leading-snug tracking-[-0.02em] text-forest-900">
                    {fact.value}
                  </span>
                  <span className="mt-1.5 block text-[0.84rem] leading-relaxed text-ink-500">
                    {fact.note}
                  </span>
                </dd>
              </div>
            ))}
          </dl>
        </div>
      </section>

      {/* ============================== CATEGORIES ============================== */}
      <section className="section bg-paper py-16 sm:py-20">
        <div className="container-lrk">
          <div className="grid gap-10 lg:grid-cols-12">
            <div className="lg:col-span-4">
              <p className="eyebrow">What we supply</p>
              <h2 className="title-lg mt-4 text-forest-900">
                Fifteen categories,{" "}
                <span className="serif-accent text-emerald-700">one catalogue.</span>
              </h2>
              <p className="lede mt-5">
                From acupressure mats and Sujok rings to TENS stimulators, cupping sets, anatomy
                models and reference books — explore the range by category.
              </p>
              <Link href="/catalogue/" className="btn btn-primary mt-7 group">
                Browse full catalogue
                <ArrowRight
                  className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-1"
                  aria-hidden="true"
                />
              </Link>
            </div>

            <div className="lg:col-span-8">
              <ul className="grid gap-3 sm:grid-cols-2">
                {categories.map((category, index) => (
                  <li key={category.slug}>
                    <Link
                      href={`/categories/${category.slug}/`}
                      className="group flex items-center justify-between gap-4 rounded-2xl border border-line bg-card px-4 py-3.5 transition-all duration-300 hover:-translate-y-0.5 hover:border-gold-400 hover:shadow-card"
                    >
                      <span className="flex items-baseline gap-3">
                        <span className="font-sans text-[0.66rem] font-semibold tracking-[0.12em] text-gold-600">
                          {String(index + 1).padStart(2, "0")}
                        </span>
                        <span className="font-display text-[0.9rem] font-bold text-forest-900 transition-colors group-hover:text-emerald-700">
                          {category.name}
                        </span>
                      </span>
                      <ArrowUpRight
                        className="h-4 w-4 shrink-0 text-ink-400 transition-colors group-hover:text-gold-600"
                        aria-hidden="true"
                      />
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      </section>

      {/* ============================== PRINCIPLES ============================== */}
      <section className="bg-forest-950 section relative isolate overflow-hidden text-ivory-50">
        <svg
          aria-hidden="true"
          viewBox="0 0 700 700"
          className="pointer-events-none absolute -right-52 -top-56 h-[40rem] w-[40rem] opacity-[0.12]"
          fill="none"
        >
          <circle cx="350" cy="350" r="320" stroke="#D9BD79" strokeWidth="1" />
          <circle cx="350" cy="350" r="244" stroke="#D9BD79" strokeWidth="1" strokeDasharray="2 9" />
          <circle cx="350" cy="350" r="160" stroke="#D9BD79" strokeWidth="1" />
        </svg>
        <div className="container-lrk relative z-10">
          <div className="max-w-2xl">
            <p className="eyebrow eyebrow-light">How we work</p>
            <h2 className="title-lg mt-4 text-ivory-50">
              Four things we{" "}
              <span className="serif-accent text-gold-300">stand by.</span>
            </h2>
            <p className="lede mt-5 text-ivory-100/65">
              Our approach is simple: show you the real range, show clear prices, and be clear about
              what we can and cannot do yet.
            </p>
          </div>
          <div className="mt-12 grid gap-x-8 gap-y-9 sm:grid-cols-2">
            {principles.map((principle, index) => (
              <article
                key={principle.title}
                className="flex gap-5 border-t border-ivory-100/15 pt-6"
              >
                <span className="font-serif text-[2rem] font-medium italic leading-none text-gold-400">
                  {String(index + 1).padStart(2, "0")}
                </span>
                <div>
                  <h3 className="font-display text-[1.1rem] font-bold leading-snug tracking-[-0.015em] text-ivory-50">
                    {principle.title}
                  </h3>
                  <p className="mt-2.5 text-[0.9rem] leading-relaxed text-ivory-100/60">
                    {principle.copy}
                  </p>
                </div>
              </article>
            ))}
          </div>

          <div className="mt-12 flex flex-col gap-4 rounded-[1.5rem] border border-ivory-100/12 bg-ivory-100/[0.04] px-6 py-5 sm:flex-row sm:items-center sm:justify-between">
            <p className="flex max-w-xl items-start gap-3 text-[0.9rem] leading-relaxed text-ivory-100/70">
              <Users className="mt-0.5 h-4.5 w-4.5 shrink-0 text-gold-400" aria-hidden="true" />
              <span>
                Buying for a clinic, store or reselling business? Head to our wholesale page to
                share your product list and quantities.
              </span>
            </p>
            <div className="flex flex-wrap gap-3">
              <Link href="/wholesale/" className="btn btn-gold btn-sm">
                Wholesale enquiries
                <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
              </Link>
              <WhatsAppButton href={wholesaleWhatsAppLink()} variant="outline-light" size="sm">
                Bulk WhatsApp
              </WhatsAppButton>
            </div>
          </div>
        </div>
      </section>

      {/* ============================== CTA ============================== */}
      <div className="bg-paper pb-20 pt-4 lg:pb-24 lg:pt-16">
        <CtaBand
          eyebrow="Come and see us"
          title={
            <>
              Visit the store at Ramkoti X Road, or{" "}
              <span className="serif-accent text-gold-300">message us first.</span>
            </>
          }
          description={`${site.address.full}. Open ${site.hours.display} — please call ${site.phones[0].label} to confirm operating days before visiting.`}
        >
          <a
            href={site.directionsUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="btn btn-gold btn-lg"
          >
            <MapPin className="h-4 w-4" aria-hidden="true" />
            Get directions
            <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
          </a>
          <Link href="/contact/" className="btn btn-outline-light btn-lg">
            Contact LRK
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </Link>
        </CtaBand>
      </div>
    </>
  );
}
