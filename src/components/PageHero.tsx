import type { ReactNode } from "react";
import { Breadcrumbs, type Crumb } from "@/components/Breadcrumbs";

type PageHeroProps = {
  eyebrow: string;
  title: ReactNode;
  description?: ReactNode;
  breadcrumbs: Crumb[];
  children?: ReactNode;
  /** Optional aside content aligned right on large screens. */
  aside?: ReactNode;
};

/**
 * Compact dark editorial masthead used at the top of every inner page.
 */
export function PageHero({ eyebrow, title, description, breadcrumbs, children, aside }: PageHeroProps) {
  return (
    <section className="grain bg-forest-rich relative isolate overflow-hidden text-ivory-50">
      {/* Decorative arcs */}
      <svg
        aria-hidden="true"
        viewBox="0 0 640 640"
        className="pointer-events-none absolute -right-40 -top-48 h-[36rem] w-[36rem] opacity-[0.22] sm:-right-24 lg:right-[-6rem] lg:h-[44rem] lg:w-[44rem]"
        fill="none"
      >
        <circle cx="320" cy="320" r="300" stroke="#D9BD79" strokeWidth="1" />
        <circle cx="320" cy="320" r="236" stroke="#D9BD79" strokeWidth="1" strokeDasharray="3 7" />
        <circle cx="320" cy="320" r="168" stroke="#D9BD79" strokeWidth="1" />
        <circle cx="320" cy="320" r="92" stroke="#D9BD79" strokeWidth="1" />
        <path d="M20 470c110-56 250-58 380 10s200 66 240 30" stroke="#D9BD79" strokeWidth="1.5" />
      </svg>
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 bottom-0 h-40 bg-gradient-to-t from-forest-950/60 to-transparent"
      />

      <div className="container-lrk relative z-10 pb-14 pt-7 sm:pb-16 lg:pb-20 lg:pt-9">
        <Breadcrumbs items={breadcrumbs} tone="light" />

        <div className="mt-9 grid gap-10 lg:mt-12 lg:grid-cols-12 lg:items-end">
          <div className={aside ? "lg:col-span-8" : "lg:col-span-10"}>
            <p className="eyebrow eyebrow-light">{eyebrow}</p>
            <h1 className="title-xl mt-5 max-w-4xl text-ivory-50">{title}</h1>
            {description && (
              <div className="lede mt-6 max-w-2xl text-ivory-100/72">{description}</div>
            )}
            {children && <div className="mt-8 flex flex-wrap items-center gap-3">{children}</div>}
          </div>
          {aside && <div className="lg:col-span-4">{aside}</div>}
        </div>
      </div>
    </section>
  );
}
