import Image from "next/image";
import Link from "next/link";
import { ArrowUpRight, Clock, Mail, MapPin, Phone } from "lucide-react";
import { InstagramIcon, WhatsAppIcon } from "@/components/icons";
import { categories } from "@/data/categories";
import { POLICY_PENDING_MESSAGE, policies } from "@/data/policies";
import { mainNav, site } from "@/data/site";
import { generalWhatsAppLink, telLink } from "@/lib/whatsapp";

export function Footer() {
  const year = new Date().getFullYear();
  const [primaryPhone, secondaryPhone] = site.phones;
  const hasPendingPolicies = policies.some((policy) => !policy.approved);

  return (
    <footer className="relative overflow-hidden bg-forest-950 text-ivory-100">
      {/* gold hairline */}
      <div
        aria-hidden="true"
        className="h-px w-full bg-gradient-to-r from-transparent via-gold-400/60 to-transparent"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -right-40 -top-40 h-[28rem] w-[28rem] rounded-full border border-gold-400/10"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -right-24 -top-24 h-[20rem] w-[20rem] rounded-full border border-gold-400/10"
      />

      <div className="container-lrk relative py-16 lg:py-20">
        <div className="grid gap-12 lg:grid-cols-12 lg:gap-8">
          {/* Brand */}
          <div className="lg:col-span-4">
            <Link
              href="/"
              aria-label="LRK Acupressure Healthcare Systems — Home"
              className="inline-block rounded-2xl focus-visible:outline-offset-4"
            >
              <Image
                src="/images/brand/lrk-logo-full.png"
                alt="LRK Acupressure HealthCare Systems"
                width={640}
                height={640}
                className="h-auto w-40 rounded-2xl bg-black ring-1 ring-gold-400/25 sm:w-44"
              />
            </Link>
            <p className="mt-6 max-w-sm text-[0.92rem] leading-relaxed text-ivory-100/65">
              {site.positioning} Single-piece and bulk purchases are available, with online orders
              currently accepted within Hyderabad city only.
            </p>
            <div className="mt-6 flex flex-wrap gap-2">
              {site.businessTypeList.map((type) => (
                <span
                  key={type}
                  className="rounded-full border border-gold-400/25 bg-gold-400/[0.06] px-3 py-1 font-display text-[0.64rem] font-bold uppercase tracking-[0.16em] text-gold-300"
                >
                  {type}
                </span>
              ))}
            </div>
            <div className="mt-6 flex items-center gap-2.5">
              <a
                href={site.instagram.url}
                target="_blank"
                rel="noopener noreferrer"
                aria-label={`LRK on Instagram (${site.instagram.handle})`}
                className="inline-flex h-11 w-11 items-center justify-center rounded-full border border-ivory-100/15 text-ivory-100/80 transition-colors hover:border-gold-400 hover:text-gold-300"
              >
                <InstagramIcon className="h-[1.15rem] w-[1.15rem]" />
              </a>
              <a
                href={generalWhatsAppLink()}
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Message LRK on WhatsApp"
                className="inline-flex h-11 w-11 items-center justify-center rounded-full border border-ivory-100/15 text-ivory-100/80 transition-colors hover:border-gold-400 hover:text-gold-300"
              >
                <WhatsAppIcon className="h-[1.15rem] w-[1.15rem]" />
              </a>
              <a
                href={`mailto:${site.email}`}
                aria-label={`Email LRK at ${site.email}`}
                className="inline-flex h-11 w-11 items-center justify-center rounded-full border border-ivory-100/15 text-ivory-100/80 transition-colors hover:border-gold-400 hover:text-gold-300"
              >
                <Mail className="h-[1.05rem] w-[1.05rem]" aria-hidden="true" />
              </a>
            </div>
          </div>

          {/* Explore */}
          <div className="lg:col-span-2">
            <h2 className="font-display text-[0.68rem] font-extrabold uppercase tracking-[0.22em] text-gold-400">
              Explore
            </h2>
            <ul className="mt-5 space-y-3">
              {mainNav.map((item) => (
                <li key={item.href}>
                  <Link
                    href={item.href}
                    className="text-[0.9rem] text-ivory-100/70 transition-colors hover:text-gold-300"
                  >
                    {item.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Categories */}
          <div className="lg:col-span-3">
            <h2 className="font-display text-[0.68rem] font-extrabold uppercase tracking-[0.22em] text-gold-400">
              Catalogue categories
            </h2>
            <ul className="mt-5 grid grid-cols-1 gap-x-4 gap-y-3 sm:grid-cols-2 lg:grid-cols-1">
              {categories.slice(0, 7).map((category) => (
                <li key={category.slug}>
                  <Link
                    href={`/categories/${category.slug}/`}
                    className="text-[0.9rem] text-ivory-100/70 transition-colors hover:text-gold-300"
                  >
                    {category.name}
                  </Link>
                </li>
              ))}
            </ul>
            <Link
              href="/catalogue/"
              className="mt-5 inline-flex items-center gap-1.5 font-display text-[0.78rem] font-bold text-gold-300 transition-colors hover:text-gold-200"
            >
              View all {categories.length} categories
              <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
            </Link>
          </div>

          {/* Visit */}
          <div className="lg:col-span-3">
            <h2 className="font-display text-[0.68rem] font-extrabold uppercase tracking-[0.22em] text-gold-400">
              Visit the store
            </h2>
            <address className="mt-5 space-y-3.5 not-italic">
              <p className="flex items-start gap-3 text-[0.9rem] leading-relaxed text-ivory-100/70">
                <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-gold-400" aria-hidden="true" />
                <span>
                  {site.address.line1}, {site.address.line2}, {site.address.locality},{" "}
                  {site.address.city}, {site.address.region} {site.address.postalCode}
                </span>
              </p>
              <p className="flex items-start gap-3 text-[0.9rem] leading-relaxed text-ivory-100/70">
                <Clock className="mt-0.5 h-4 w-4 shrink-0 text-gold-400" aria-hidden="true" />
                <span>
                  {site.hours.display}
                  <span className="block text-[0.8rem] text-ivory-100/45">{site.hours.note}</span>
                </span>
              </p>
              <p className="flex items-start gap-3 text-[0.9rem] leading-relaxed text-ivory-100/70">
                <Phone className="mt-0.5 h-4 w-4 shrink-0 text-gold-400" aria-hidden="true" />
                <span className="flex flex-col gap-1">
                  <a href={telLink(primaryPhone.tel)} className="transition-colors hover:text-gold-300">
                    {primaryPhone.label}
                  </a>
                  <a
                    href={telLink(secondaryPhone.tel)}
                    className="transition-colors hover:text-gold-300"
                  >
                    {secondaryPhone.label}
                  </a>
                </span>
              </p>
              <p className="flex items-start gap-3 text-[0.9rem] leading-relaxed text-ivory-100/70">
                <Mail className="mt-0.5 h-4 w-4 shrink-0 text-gold-400" aria-hidden="true" />
                <a
                  href={`mailto:${site.email}`}
                  className="break-all transition-colors hover:text-gold-300"
                >
                  {site.email}
                </a>
              </p>
            </address>
            <a
              href={site.directionsUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="btn btn-outline-light btn-sm mt-5"
            >
              <MapPin className="h-3.5 w-3.5" aria-hidden="true" />
              Open in Google Maps
            </a>
          </div>
        </div>

        {/* Policies + legal */}
        <div className="mt-14 border-t border-ivory-100/10 pt-8">
          <div className="flex flex-col gap-5 lg:flex-row lg:items-start lg:justify-between">
            <div className="flex flex-wrap gap-x-6 gap-y-2.5">
              {policies.map((policy) => (
                <Link
                  key={policy.slug}
                  href={`/${policy.slug}/`}
                  className="inline-flex items-center gap-1.5 text-[0.82rem] text-ivory-100/60 transition-colors hover:text-gold-300"
                >
                  {policy.shortTitle}
                  {!policy.approved && (
                    <span className="rounded-full border border-gold-400/25 px-1.5 py-px text-[0.55rem] font-semibold uppercase tracking-[0.1em] text-gold-300/80">
                      Pending
                    </span>
                  )}
                </Link>
              ))}
            </div>
            <p className="max-w-md text-[0.78rem] leading-relaxed text-ivory-100/45 lg:text-right">
              {hasPendingPolicies && `${POLICY_PENDING_MESSAGE} `}Online checkout is not live yet.
              Cash on Delivery is not available.
            </p>
          </div>

          <div className="mt-7 flex flex-col gap-3 border-t border-ivory-100/10 pt-6 text-[0.76rem] leading-relaxed text-ivory-100/40 md:flex-row md:items-center md:justify-between">
            <p>
              © {year} {site.name}. Wholesaler, distributor and retailer — not a manufacturer.
            </p>
            <p className="max-w-xl md:text-right">
              Product information is for general identification and enquiry only and is not medical
              advice.
            </p>
          </div>
        </div>
      </div>
    </footer>
  );
}
