import type { Metadata } from "next";
import Link from "next/link";
import {
  ArrowDown,
  ArrowRight,
  ArrowUpRight,
  Building2,
  Check,
  ClipboardList,
  Handshake,
  MessageSquareText,
  Package,
  Stethoscope,
  Store,
  Users,
} from "lucide-react";
import { CtaBand } from "@/components/CtaBand";
import { FaqAccordion } from "@/components/FaqAccordion";
import { PageHero } from "@/components/PageHero";
import { WhatsAppButton } from "@/components/WhatsAppButton";
import { WholesaleForm } from "@/components/WholesaleForm";
import { WhatsAppIcon } from "@/components/icons";
import { categories } from "@/data/categories";
import { wholesaleFaqs } from "@/data/faqs";
import { site } from "@/data/site";
import { buildMetadata } from "@/lib/seo";
import { telLink, wholesaleWhatsAppLink } from "@/lib/whatsapp";

export const metadata: Metadata = buildMetadata({
  title: "Wholesale & Professional Buyers — Bulk Acupressure & Wellness Supplies",
  description:
    "Source acupressure, Sujok, magnetic therapy, physiotherapy, cupping and wellness products in bulk from LRK Acupressure Healthcare Systems, Ramkoti, Hyderabad. Wholesale, distribution and retail; share your product list and quantities for a quotation.",
  path: "/wholesale/",
});

const buyerGroups = [
  {
    title: "Retailers & resellers",
    copy: "Stock your shop or online store with acupressure, Sujok, magnetic therapy and wellness lines from the LRK catalogue. Share the range you want to carry and approximate quantities.",
    icon: Store,
    tag: "For shops & resellers",
  },
  {
    title: "Clinics & therapy centres",
    copy: "Set up or restock a practice with TENS stimulators, cupping sets, acupuncture supplies, supports, charts and models — combine everything into one enquiry.",
    icon: Stethoscope,
    tag: "For clinics & centres",
  },
  {
    title: "Practitioners & therapists",
    copy: "Physiotherapists, acupressure and Sujok practitioners, massage therapists and wellness consultants can source instruments, consumables and reference material.",
    icon: Users,
    tag: "For practitioners",
  },
  {
    title: "Bulk & institutional buyers",
    copy: "Buying for a training programme, corporate wellness initiative or larger requirement? Send your list with quantities and we will confirm what is possible.",
    icon: Building2,
    tag: "For larger requirements",
  },
];

const wholesaleSteps = [
  {
    number: "01",
    title: "Send us your requirement",
    copy: "Use the wholesale enquiry form, message us on WhatsApp or email us. Include product names or catalogue codes, approximate quantities and your city.",
    icon: ClipboardList,
  },
  {
    number: "02",
    title: "We check the store and confirm",
    copy: "Our team reviews your list against current stock at the Ramkoti store and responds with availability and the price for the models and quantities you need.",
    icon: MessageSquareText,
  },
  {
    number: "03",
    title: "You review the quotation",
    copy: "Nothing is charged on this website. Take your time to review pricing and availability with our team before you decide — there is no obligation.",
    icon: Handshake,
  },
  {
    number: "04",
    title: "Confirm and arrange collection or delivery",
    copy: "Once you approve, our team explains the payment method and delivery arrangement. Online orders on this website are currently within Hyderabad city only.",
    icon: Package,
  },
];

const checklist = [
  "Product names and/or catalogue codes",
  "Approximate quantity per item",
  "Your business or clinic name (if applicable)",
  "Your city and delivery PIN code",
  "A phone number we can reach you on",
];

export default function WholesalePage() {
  return (
    <>
      <PageHero
        eyebrow="Wholesale & professional buyers"
        title={
          <>
            Stock the range your customers{" "}
            <span className="serif-accent text-gold-300">ask for.</span>
          </>
        }
        description="LRK Acupressure Healthcare Systems is a wholesaler, distributor and retailer supplying acupressure, Sujok, magnetic therapy, physiotherapy, cupping, massage and wellness products — single piece or bulk. Send your list and our team will confirm availability and pricing."
        breadcrumbs={[{ name: "Wholesale & Professional Buyers", href: "/wholesale/" }]}
      >
        <a href="#wholesale-form" className="btn btn-gold btn-lg group">
          Request a wholesale quotation
          <ArrowDown
            className="h-4 w-4 transition-transform duration-300 group-hover:translate-y-0.5"
            aria-hidden="true"
          />
        </a>
        <WhatsAppButton href={wholesaleWhatsAppLink()} variant="outline-light" size="lg">
          Bulk enquiry on WhatsApp
        </WhatsAppButton>
      </PageHero>

      {/* ============================== WHO WE SUPPLY ============================== */}
      <section className="section bg-paper" aria-labelledby="who-we-supply">
        <div className="container-lrk">
          <div className="grid gap-8 lg:grid-cols-12 lg:items-end">
            <div className="lg:col-span-7">
              <p className="eyebrow">Who we supply</p>
              <h2 id="who-we-supply" className="title-lg mt-4 text-forest-900">
                Retail, wholesale and{" "}
                <span className="serif-accent text-emerald-700">everything between.</span>
              </h2>
            </div>
            <div className="lg:col-span-5">
              <p className="lede">
                We are not a manufacturer — we are a Hyderabad-based wholesaler, distributor and
                retailer. That means you buy from a local source that keeps the catalogue range on
                the shelf and confirms every order personally.
              </p>
            </div>
          </div>

          <div className="mt-12 grid gap-5 sm:grid-cols-2 lg:mt-14">
            {buyerGroups.map((group) => (
              <article
                key={group.title}
                className="group relative overflow-hidden rounded-[1.6rem] border border-line bg-card p-6 shadow-card transition-all duration-500 hover:-translate-y-1 hover:border-gold-400/80 hover:shadow-soft sm:p-7"
              >
                <div className="flex items-start justify-between gap-4">
                  <span className="flex h-12 w-12 items-center justify-center rounded-2xl border border-gold-400/50 bg-gold-100/60 text-emerald-800">
                    <group.icon className="h-5 w-5" aria-hidden="true" />
                  </span>
                  <span className="rounded-full border border-line bg-ivory-100 px-3 py-1 font-display text-[0.6rem] font-extrabold uppercase tracking-[0.16em] text-gold-700">
                    {group.tag}
                  </span>
                </div>
                <h3 className="mt-5 font-display text-[1.22rem] font-bold leading-snug tracking-[-0.02em] text-forest-900">
                  {group.title}
                </h3>
                <p className="mt-2.5 text-[0.92rem] leading-relaxed text-ink-600">{group.copy}</p>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* ============================== WHAT YOU CAN SOURCE ============================== */}
      <section className="bg-forest-950 section relative isolate overflow-hidden text-ivory-50">
        <svg
          aria-hidden="true"
          viewBox="0 0 700 700"
          className="pointer-events-none absolute -right-48 -top-56 h-[40rem] w-[40rem] opacity-[0.12]"
          fill="none"
        >
          <circle cx="350" cy="350" r="320" stroke="#D9BD79" strokeWidth="1" />
          <circle cx="350" cy="350" r="244" stroke="#D9BD79" strokeWidth="1" strokeDasharray="2 9" />
          <circle cx="350" cy="350" r="160" stroke="#D9BD79" strokeWidth="1" />
        </svg>
        <div className="container-lrk relative z-10">
          <div className="grid gap-10 lg:grid-cols-12 lg:gap-14">
            <div className="lg:col-span-5">
              <p className="eyebrow eyebrow-light">The range</p>
              <h2 className="title-lg mt-4 text-ivory-50">
                {categories.length} categories to{" "}
                <span className="serif-accent text-gold-300">build your order from.</span>
              </h2>
              <p className="lede mt-5 text-ivory-100/65">
                Source across the LRK catalogue — whether you need one line for your shelf or a
                mixed list of instruments, supports and reference material. Catalogue codes are
                printed on each product page to make quoting simple.
              </p>
              <div className="mt-8 flex flex-wrap gap-3">
                <Link href="/catalogue/" className="btn btn-gold group">
                  Browse the catalogue
                  <ArrowRight
                    className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-1"
                    aria-hidden="true"
                  />
                </Link>
                <Link href="/products/" className="btn btn-outline-light">
                  Product directory
                </Link>
              </div>
            </div>

            <div className="lg:col-span-7">
              <ul className="grid gap-2.5 sm:grid-cols-2">
                {categories.map((category, index) => (
                  <li key={category.slug}>
                    <Link
                      href={`/categories/${category.slug}/`}
                      className="group flex items-center justify-between gap-3 rounded-2xl border border-ivory-100/12 bg-ivory-100/[0.04] px-4 py-3 transition-colors hover:border-gold-400/50 hover:bg-ivory-100/[0.08]"
                    >
                      <span className="flex items-baseline gap-3">
                        <span className="font-serif text-[0.95rem] font-medium italic text-gold-400">
                          {String(index + 1).padStart(2, "0")}
                        </span>
                        <span className="font-display text-[0.88rem] font-bold text-ivory-50">
                          {category.name}
                        </span>
                      </span>
                      <ArrowUpRight
                        className="h-3.5 w-3.5 shrink-0 text-ivory-100/30 transition-colors group-hover:text-gold-300"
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

      {/* ============================== HOW IT WORKS ============================== */}
      <section className="section bg-paper" aria-labelledby="how-wholesale-works">
        <div className="container-lrk">
          <div className="max-w-2xl">
            <p className="eyebrow">How wholesale works</p>
            <h2 id="how-wholesale-works" className="title-lg mt-4 text-forest-900">
              From list to quotation,{" "}
              <span className="serif-accent text-emerald-700">in four steps.</span>
            </h2>
            <p className="lede mt-5">
              Wholesale pricing depends on the products, models and quantities you need. There is no
              automated checkout for bulk orders — our team quotes you personally.
            </p>
          </div>

          <ol className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-4 lg:gap-7">
            {wholesaleSteps.map((step) => (
              <li
                key={step.number}
                className="relative flex flex-col rounded-[1.6rem] border border-line bg-card p-6 shadow-card"
              >
                <div className="flex items-center justify-between">
                  <span className="font-serif text-[2.3rem] font-medium italic leading-none text-gold-600/80">
                    {step.number}
                  </span>
                  <span className="flex h-11 w-11 items-center justify-center rounded-full bg-sage-100 text-emerald-800">
                    <step.icon className="h-5 w-5" aria-hidden="true" />
                  </span>
                </div>
                <h3 className="mt-6 font-display text-[1.08rem] font-bold leading-snug tracking-[-0.015em] text-forest-900">
                  {step.title}
                </h3>
                <p className="mt-2.5 text-[0.88rem] leading-relaxed text-ink-600">{step.copy}</p>
              </li>
            ))}
          </ol>

          <p className="mt-8 flex items-start gap-2.5 text-[0.84rem] leading-relaxed text-ink-500">
            <Check className="mt-0.5 h-4 w-4 shrink-0 text-emerald-700" aria-hidden="true" />
            <span>
              <strong className="font-semibold text-ink-700">A note on delivery:</strong> online
              orders through this website are currently accepted within Hyderabad city only. For
              bulk requirements outside Hyderabad, share your location with our team and we will
              tell you what is possible. Cash on Delivery is not available.
            </span>
          </p>
        </div>
      </section>

      {/* ============================== FORM ============================== */}
      <section id="wholesale-form" className="section bg-ivory-50 scroll-mt-24">
        <div className="container-lrk">
          <div className="grid gap-10 lg:grid-cols-12 lg:gap-12">
            <div className="lg:col-span-5">
              <p className="eyebrow">Wholesale enquiry</p>
              <h2 className="title-lg mt-4 text-forest-900">
                Tell us what you need.{" "}
                <span className="serif-accent text-emerald-700">We’ll do the maths.</span>
              </h2>
              <p className="lede mt-5">
                The more detail you share, the faster our team can put together an accurate
                quotation for your list.
              </p>

              <div className="mt-8 rounded-[1.5rem] border border-line bg-card p-5 shadow-card sm:p-6">
                <h3 className="font-display text-[0.7rem] font-extrabold uppercase tracking-[0.2em] text-gold-700">
                  What to include
                </h3>
                <ul className="mt-4 space-y-3">
                  {checklist.map((item) => (
                    <li key={item} className="flex items-start gap-3 text-[0.9rem] text-ink-700">
                      <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-emerald-800 text-gold-300">
                        <Check className="h-3 w-3" aria-hidden="true" />
                      </span>
                      {item}
                    </li>
                  ))}
                </ul>
              </div>

              <div className="mt-6 space-y-3.5">
                <a
                  href={wholesaleWhatsAppLink()}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="group flex items-start gap-4 rounded-2xl border border-line bg-card px-5 py-4 transition-colors hover:border-emerald-700/40"
                >
                  <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-forest-900 text-gold-300">
                    <WhatsAppIcon className="h-[1.1rem] w-[1.1rem]" />
                  </span>
                  <span>
                    <span className="block font-display text-[0.86rem] font-bold text-forest-900">
                      Prefer WhatsApp? Send a bulk enquiry
                    </span>
                    <span className="mt-0.5 block text-[0.82rem] text-ink-500">
                      {site.phones[0].label} · opens with a ready message
                    </span>
                  </span>
                </a>
                <a
                  href={telLink(site.phones[0].tel)}
                  className="group flex items-start gap-4 rounded-2xl border border-line bg-card px-5 py-4 transition-colors hover:border-emerald-700/40"
                >
                  <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-forest-900 text-gold-300">
                    <ArrowUpRight className="h-[1.1rem] w-[1.1rem]" aria-hidden="true" />
                  </span>
                  <span>
                    <span className="block font-display text-[0.86rem] font-bold text-forest-900">
                      Call the store
                    </span>
                    <span className="mt-0.5 block text-[0.82rem] text-ink-500">
                      {site.phones[0].label} · {site.hours.display} (call to confirm days)
                    </span>
                  </span>
                </a>
              </div>
            </div>

            <div className="lg:col-span-7">
              <WholesaleForm />
            </div>
          </div>
        </div>
      </section>

      {/* ============================== FAQ ============================== */}
      <section className="section bg-paper" aria-labelledby="wholesale-faq">
        <div className="container-lrk">
          <div className="grid gap-10 lg:grid-cols-12 lg:gap-14">
            <div className="lg:col-span-4">
              <p className="eyebrow">Wholesale FAQ</p>
              <h2 id="wholesale-faq" className="title-lg mt-4 text-forest-900">
                Common questions{" "}
                <span className="serif-accent text-emerald-700">from buyers.</span>
              </h2>
              <p className="lede mt-5">
                Minimums, pricing and supply — answered plainly. For anything specific to your list,
                message our team.
              </p>
              <WhatsAppButton href={wholesaleWhatsAppLink()} variant="whatsapp" size="sm" className="mt-7">
                Ask on WhatsApp
              </WhatsAppButton>
            </div>
            <div className="lg:col-span-8">
              <FaqAccordion faqs={wholesaleFaqs} name="wholesale-faq" />
            </div>
          </div>
        </div>
      </section>

      <div className="bg-paper pb-20 pt-4 lg:pb-24">
        <CtaBand
          eyebrow="Retail customer?"
          title={
            <>
              Buying just one piece?{" "}
              <span className="serif-accent text-gold-300">You’re welcome too.</span>
            </>
          }
          description="LRK is a retailer as well as a wholesaler. Browse the catalogue, pick what you need and message us for the current price — single-piece purchases are available."
        >
          <Link href="/catalogue/" className="btn btn-gold btn-lg group">
            Browse Product Catalogue
            <ArrowRight
              className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-1"
              aria-hidden="true"
            />
          </Link>
          <Link href="/contact/" className="btn btn-outline-light btn-lg">
            Contact LRK
          </Link>
        </CtaBand>
      </div>
    </>
  );
}
