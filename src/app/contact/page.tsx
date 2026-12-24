import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import {
  ArrowRight,
  ArrowUpRight,
  Check,
  Clock,
  Mail,
  MapPin,
  Phone,
  ShieldCheck,
  Store,
  Wallet,
} from "lucide-react";
import { ContactEnquiryForm } from "@/components/ContactEnquiryForm";
import { DeliveryZoneChecker } from "@/components/DeliveryZoneChecker";
import { PageHero } from "@/components/PageHero";
import { WhatsAppButton } from "@/components/WhatsAppButton";
import { InstagramIcon, WhatsAppIcon } from "@/components/icons";
import { site } from "@/data/site";
import { buildMetadata } from "@/lib/seo";
import {
  generalWhatsAppLink,
  mailtoLink,
  telLink,
  wholesaleWhatsAppLink,
} from "@/lib/whatsapp";

export const metadata: Metadata = buildMetadata({
  title: "Contact LRK — WhatsApp, Phone, Email & Store Address in Hyderabad",
  description:
    "Contact LRK Acupressure Healthcare Systems at Ramkoti X Road, King Koti, Hyderabad 500001. WhatsApp or call +91 90325 19502 (alternate +91 93963 59701), email acupressurelrk@gmail.com, or send an enquiry about products, prices and wholesale orders.",
  path: "/contact/",
});

const orderFacts = [
  {
    title: "Online orders within Hyderabad only",
    copy: "Online orders are currently accepted within Hyderabad city only. Share your PIN code with our team to confirm serviceability for your address.",
    icon: MapPin,
  },
  {
    title: "No Cash on Delivery",
    copy: "Cash on Delivery is not available. Our team will explain the accepted payment method when confirming your order.",
    icon: Wallet,
  },
  {
    title: "No online payment yet",
    copy: "Online checkout is not live on this website, so no payment is collected here. You confirm every order with our team first.",
    icon: ShieldCheck,
  },
];

export default function ContactPage() {
  const [primaryPhone, secondaryPhone] = site.phones;

  return (
    <>
      <PageHero
        eyebrow="Contact LRK"
        title={
          <>
            Tell us what you’re looking for —{" "}
            <span className="serif-accent text-gold-300">we’ll help you find it.</span>
          </>
        }
        description="Questions about a product, its price, availability or a wholesale list? Message us on WhatsApp, call during store hours, send an email or use the enquiry form below. You can also visit the store at Ramkoti X Road."
        breadcrumbs={[{ name: "Contact", href: "/contact/" }]}
      >
        <WhatsAppButton href={generalWhatsAppLink()} variant="gold" size="lg">
          Enquire on WhatsApp
        </WhatsAppButton>
        <a href={telLink(primaryPhone.tel)} className="btn btn-outline-light btn-lg">
          <Phone className="h-4 w-4" aria-hidden="true" />
          {primaryPhone.label}
        </a>
      </PageHero>

      {/* ============================== CHANNELS + FORM ============================== */}
      <section className="section bg-paper" aria-labelledby="contact-channels">
        <div className="container-lrk">
          <div className="grid gap-10 lg:grid-cols-12 lg:gap-12">
            {/* Contact channels */}
            <div className="lg:col-span-5">
              <p className="eyebrow">Reach us directly</p>
              <h2 id="contact-channels" className="title-lg mt-4 text-forest-900">
                The quickest ways to{" "}
                <span className="serif-accent text-emerald-700">get an answer.</span>
              </h2>
              <p className="lede mt-5">
                For prices and availability, WhatsApp is usually fastest — send the product name or
                catalogue code and the quantity you need.
              </p>

              <ul className="mt-8 space-y-4">
                {/* WhatsApp */}
                <li className="rounded-[1.5rem] border border-line bg-card p-5 shadow-card sm:p-6">
                  <div className="flex items-start gap-4">
                    <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-forest-900 text-gold-300">
                      <WhatsAppIcon className="h-5 w-5" />
                    </span>
                    <div className="min-w-0 flex-1">
                      <p className="font-display text-[0.68rem] font-extrabold uppercase tracking-[0.2em] text-gold-700">
                        WhatsApp
                      </p>
                      <p className="mt-1.5 font-display text-[1.05rem] font-bold text-forest-900">
                        Message our team
                      </p>
                      <div className="mt-2.5 flex flex-wrap gap-2.5">
                        <a
                          href={generalWhatsAppLink("primary")}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="btn btn-whatsapp btn-sm"
                        >
                          <WhatsAppIcon className="h-4 w-4" />
                          {primaryPhone.label}
                        </a>
                        <a
                          href={generalWhatsAppLink("secondary")}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="btn btn-outline-dark btn-sm"
                        >
                          <WhatsAppIcon className="h-4 w-4 text-emerald-700" />
                          {secondaryPhone.label}
                        </a>
                      </div>
                      <p className="mt-2.5 text-[0.8rem] leading-relaxed text-ink-500">
                        Opens WhatsApp with a short pre-filled message — you press send.
                      </p>
                    </div>
                  </div>
                </li>

                {/* Phone */}
                <li className="rounded-[1.5rem] border border-line bg-card p-5 shadow-card sm:p-6">
                  <div className="flex items-start gap-4">
                    <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl border border-gold-400/50 bg-gold-100/60 text-emerald-800">
                      <Phone className="h-5 w-5" aria-hidden="true" />
                    </span>
                    <div className="min-w-0 flex-1">
                      <p className="font-display text-[0.68rem] font-extrabold uppercase tracking-[0.2em] text-gold-700">
                        Call the store
                      </p>
                      <div className="mt-2 flex flex-col gap-1.5">
                        <a
                          href={telLink(primaryPhone.tel)}
                          className="w-fit font-display text-[1.05rem] font-bold text-forest-900 underline decoration-gold-400/70 decoration-2 underline-offset-4 transition-colors hover:text-emerald-700"
                        >
                          {primaryPhone.label}
                        </a>
                        <a
                          href={telLink(secondaryPhone.tel)}
                          className="w-fit font-display text-[1.05rem] font-bold text-forest-900 underline decoration-gold-400/70 decoration-2 underline-offset-4 transition-colors hover:text-emerald-700"
                        >
                          {secondaryPhone.label}
                        </a>
                      </div>
                      <p className="mt-2.5 flex items-start gap-2 text-[0.82rem] leading-relaxed text-ink-500">
                        <Clock className="mt-0.5 h-3.5 w-3.5 shrink-0 text-gold-700" aria-hidden="true" />
                        <span>
                          Store hours {site.hours.display}. Operating days are being confirmed —
                          please call before visiting.
                        </span>
                      </p>
                    </div>
                  </div>
                </li>

                {/* Email + Instagram (stacked so the full address stays on one line) */}
                <li className="grid gap-4">
                  <a
                    href={mailtoLink("Enquiry — LRK Acupressure Healthcare Systems")}
                    className="group flex h-full flex-col rounded-[1.5rem] border border-line bg-card p-5 shadow-card transition-all duration-300 hover:-translate-y-0.5 hover:border-gold-400 sm:p-6"
                  >
                    <span className="flex h-11 w-11 items-center justify-center rounded-2xl border border-gold-400/50 bg-gold-100/60 text-emerald-800">
                      <Mail className="h-[1.1rem] w-[1.1rem]" aria-hidden="true" />
                    </span>
                    <span className="mt-4 font-display text-[0.68rem] font-extrabold uppercase tracking-[0.2em] text-gold-700">
                      Email
                    </span>
                    <span className="mt-1.5 break-all text-[0.92rem] font-semibold text-forest-900">
                      {site.email}
                    </span>
                    <span className="mt-2 inline-flex items-center gap-1.5 font-display text-[0.76rem] font-bold text-emerald-800">
                      Write to us
                      <ArrowUpRight
                        className="h-3.5 w-3.5 transition-transform duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5"
                        aria-hidden="true"
                      />
                    </span>
                  </a>

                  <a
                    href={site.instagram.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="group flex h-full flex-col rounded-[1.5rem] border border-line bg-card p-5 shadow-card transition-all duration-300 hover:-translate-y-0.5 hover:border-gold-400 sm:p-6"
                  >
                    <span className="flex h-11 w-11 items-center justify-center rounded-2xl border border-gold-400/50 bg-gold-100/60 text-emerald-800">
                      <InstagramIcon className="h-[1.1rem] w-[1.1rem]" />
                    </span>
                    <span className="mt-4 font-display text-[0.68rem] font-extrabold uppercase tracking-[0.2em] text-gold-700">
                      Instagram
                    </span>
                    <span className="mt-1.5 break-all text-[0.92rem] font-semibold text-forest-900">
                      {site.instagram.handle}
                    </span>
                    <span className="mt-2 inline-flex items-center gap-1.5 font-display text-[0.76rem] font-bold text-emerald-800">
                      Visit profile
                      <ArrowUpRight
                        className="h-3.5 w-3.5 transition-transform duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5"
                        aria-hidden="true"
                      />
                    </span>
                  </a>
                </li>
              </ul>

              <div className="mt-6 rounded-2xl border border-gold-400/50 bg-gold-100/45 px-5 py-4 text-[0.86rem] leading-relaxed text-ink-700">
                <strong className="font-display font-bold text-forest-900">
                  Wholesale or bulk buyer?
                </strong>{" "}
                Share your product list through the{" "}
                <Link
                  href="/wholesale/#wholesale-form"
                  className="font-semibold text-emerald-800 underline decoration-gold-400 decoration-2 underline-offset-4 hover:text-forest-900"
                >
                  wholesale enquiry form
                </Link>{" "}
                or{" "}
                <a
                  href={wholesaleWhatsAppLink()}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="font-semibold text-emerald-800 underline decoration-gold-400 decoration-2 underline-offset-4 hover:text-forest-900"
                >
                  message us on WhatsApp
                </a>
                .
              </div>
            </div>

            {/* Enquiry form */}
            <div className="lg:col-span-7" id="enquiry-form">
              <ContactEnquiryForm />
              <p className="mt-4 flex items-start gap-2.5 text-[0.8rem] leading-relaxed text-ink-500">
                <Check className="mt-0.5 h-3.5 w-3.5 shrink-0 text-emerald-700" aria-hidden="true" />
                <span>
                  This website does not process payments or store card details. Please do not share
                  bank details, OTPs or passwords in an enquiry message.
                </span>
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* ============================== DELIVERY ZONE + ORDER FACTS ============================== */}
      <section
        className="bg-forest-950 section relative isolate overflow-hidden text-ivory-50"
        aria-labelledby="ordering-facts"
      >
        <svg
          aria-hidden="true"
          viewBox="0 0 700 700"
          className="pointer-events-none absolute -left-52 -bottom-56 h-[40rem] w-[40rem] opacity-[0.1]"
          fill="none"
        >
          <circle cx="350" cy="350" r="320" stroke="#D9BD79" strokeWidth="1" />
          <circle cx="350" cy="350" r="244" stroke="#D9BD79" strokeWidth="1" strokeDasharray="2 9" />
          <circle cx="350" cy="350" r="160" stroke="#D9BD79" strokeWidth="1" />
        </svg>
        <div className="container-lrk relative z-10">
          <div className="grid gap-10 lg:grid-cols-12 lg:gap-12 lg:items-start">
            <div className="lg:col-span-5">
              <p className="eyebrow eyebrow-light">Online ordering today</p>
              <h2 id="ordering-facts" className="title-lg mt-4 text-ivory-50">
                What you can expect when you{" "}
                <span className="serif-accent text-gold-300">order from us.</span>
              </h2>
              <p className="lede mt-5 text-ivory-100/65">
                We would rather be clear up front. Online checkout is not live on this website yet,
                and a few things work differently from a typical online store.
              </p>

              <ul className="mt-8 space-y-5">
                {orderFacts.map((fact) => (
                  <li key={fact.title} className="flex items-start gap-4">
                    <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full border border-ivory-100/15 bg-ivory-100/[0.05] text-gold-300">
                      <fact.icon className="h-[1.15rem] w-[1.15rem]" aria-hidden="true" />
                    </span>
                    <div>
                      <h3 className="font-display text-[0.98rem] font-bold text-ivory-50">
                        {fact.title}
                      </h3>
                      <p className="mt-1.5 text-[0.88rem] leading-relaxed text-ivory-100/60">
                        {fact.copy}
                      </p>
                    </div>
                  </li>
                ))}
              </ul>
            </div>

            <div className="lg:col-span-7">
              <DeliveryZoneChecker />
            </div>
          </div>
        </div>
      </section>

      {/* ============================== STORE VISIT ============================== */}
      <section className="section bg-paper" aria-labelledby="store-visit">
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
                    <span className="absolute bottom-4 left-4 inline-flex items-center gap-2 rounded-full border border-ivory-100/20 bg-forest-950/70 px-3.5 py-2 font-display text-[0.66rem] font-bold uppercase tracking-[0.16em] text-gold-200 backdrop-blur">
                      <Store className="h-3.5 w-3.5" aria-hidden="true" />
                      Our store · Ramkoti X Road
                    </span>
                  </div>
                </div>
              </div>
            </div>

            <div className="lg:col-span-6">
              <p className="eyebrow">Visit in person</p>
              <h2 id="store-visit" className="title-lg mt-4 text-forest-900">
                Find us opposite{" "}
                <span className="serif-accent text-emerald-700">Majestic Cafe.</span>
              </h2>
              <p className="lede mt-5 max-w-xl">
                The store is on Ramkoti X Road in King Koti, Hyderabad. Drop in during opening hours
                to browse the range in person — call ahead if you want us to keep a specific item
                aside.
              </p>

              <address className="mt-8 space-y-5 not-italic">
                <div className="flex items-start gap-4">
                  <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full border border-gold-400/50 bg-gold-100/60 text-emerald-800">
                    <MapPin className="h-[1.15rem] w-[1.15rem]" aria-hidden="true" />
                  </span>
                  <div>
                    <p className="font-display text-[0.7rem] font-extrabold uppercase tracking-[0.18em] text-gold-700">
                      Store address
                    </p>
                    <p className="mt-1 text-[0.94rem] leading-relaxed text-ink-700">
                      {site.address.line1}
                      <br />
                      {site.address.line2}
                      <br />
                      {site.address.locality}, {site.address.city}
                      <br />
                      {site.address.region} {site.address.postalCode}, {site.address.country}
                    </p>
                  </div>
                </div>

                <div className="flex items-start gap-4">
                  <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full border border-gold-400/50 bg-gold-100/60 text-emerald-800">
                    <Clock className="h-[1.15rem] w-[1.15rem]" aria-hidden="true" />
                  </span>
                  <div>
                    <p className="font-display text-[0.7rem] font-extrabold uppercase tracking-[0.18em] text-gold-700">
                      Store hours
                    </p>
                    <p className="mt-1 text-[0.94rem] leading-relaxed text-ink-700">
                      {site.hours.display}
                    </p>
                    <p className="mt-1 text-[0.84rem] leading-relaxed text-ink-500">
                      Operating days are not published yet — please call to confirm before you
                      travel.
                    </p>
                  </div>
                </div>
              </address>

              <div className="mt-8 flex flex-wrap gap-3">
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
                <a href={telLink(primaryPhone.tel)} className="btn btn-outline-dark">
                  <Phone className="h-4 w-4 text-gold-700" aria-hidden="true" />
                  Call before you visit
                </a>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ============================== CTA ============================== */}
      <section className="bg-paper pb-20 lg:pb-24">
        <div className="container-lrk">
          <div className="grain bg-forest-rich relative isolate overflow-hidden rounded-[2rem] px-6 py-12 text-ivory-50 sm:px-10 sm:py-14 lg:px-14">
            <div className="relative z-10 flex flex-col gap-8 lg:flex-row lg:items-center lg:justify-between">
              <div className="max-w-2xl">
                <p className="eyebrow eyebrow-light">Still browsing?</p>
                <h2 className="title-md mt-3 text-ivory-50">
                  Start with the catalogue — then ask us{" "}
                  <span className="serif-accent text-gold-300">anything.</span>
                </h2>
                <p className="mt-3 max-w-xl text-[0.94rem] leading-relaxed text-ivory-100/65">
                  Every product page has a ready-to-send WhatsApp enquiry with the product name and
                  catalogue code already included.
                </p>
              </div>
              <div className="flex shrink-0 flex-wrap gap-3">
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
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
