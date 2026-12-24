import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, Home, Search } from "lucide-react";
import { WhatsAppButton } from "@/components/WhatsAppButton";
import { categories } from "@/data/categories";
import { generalWhatsAppLink } from "@/lib/whatsapp";

export const metadata: Metadata = {
  title: "Page not found",
  description: "The page you were looking for could not be found.",
  robots: { index: false, follow: true },
};

export default function NotFound() {
  return (
    <section className="grain bg-forest-rich relative isolate flex min-h-[70vh] items-center overflow-hidden text-ivory-50">
      <svg
        aria-hidden="true"
        viewBox="0 0 800 800"
        className="pointer-events-none absolute -right-56 -top-56 h-[46rem] w-[46rem] opacity-[0.14]"
        fill="none"
      >
        <circle cx="400" cy="400" r="370" stroke="#D9BD79" strokeWidth="1" />
        <circle cx="400" cy="400" r="290" stroke="#D9BD79" strokeWidth="1" strokeDasharray="2 9" />
        <circle cx="400" cy="400" r="200" stroke="#D9BD79" strokeWidth="1" />
        <circle cx="400" cy="400" r="110" stroke="#D9BD79" strokeWidth="1" />
      </svg>

      <div className="container-lrk relative z-10 py-20 sm:py-24">
        <div className="max-w-2xl">
          <p className="font-serif text-[5rem] font-medium italic leading-none text-gold-300/90 sm:text-[6.5rem]">
            404
          </p>
          <p className="eyebrow eyebrow-light mt-6">Page not found</p>
          <h1 className="title-xl mt-4 text-ivory-50">
            This shelf is{" "}
            <span className="serif-accent text-gold-300">empty.</span>
          </h1>
          <p className="lede mt-5 max-w-xl text-ivory-100/70">
            The page you were looking for may have moved, or the link could be mistyped. Head back
            to the catalogue to keep browsing, or ask our team and we’ll point you in the right
            direction.
          </p>

          <div className="mt-9 flex flex-wrap gap-3">
            <Link href="/catalogue/" className="btn btn-gold btn-lg group">
              <Search className="h-4 w-4" aria-hidden="true" />
              Browse Product Catalogue
              <ArrowRight
                className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-1"
                aria-hidden="true"
              />
            </Link>
            <Link href="/" className="btn btn-outline-light btn-lg">
              <Home className="h-4 w-4" aria-hidden="true" />
              Back to home
            </Link>
            <WhatsAppButton href={generalWhatsAppLink()} variant="outline-light" size="lg">
              Ask on WhatsApp
            </WhatsAppButton>
          </div>

          <div className="mt-12 border-t border-ivory-100/12 pt-6">
            <p className="font-display text-[0.66rem] font-extrabold uppercase tracking-[0.2em] text-gold-300">
              Popular categories
            </p>
            <div className="mt-4 flex flex-wrap gap-2">
              {categories.slice(0, 6).map((category) => (
                <Link
                  key={category.slug}
                  href={`/categories/${category.slug}/`}
                  className="rounded-full border border-ivory-100/15 bg-ivory-100/[0.05] px-3.5 py-1.5 text-[0.82rem] font-medium text-ivory-100/80 transition-colors hover:border-gold-400/60 hover:text-gold-200"
                >
                  {category.shortName}
                </Link>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
