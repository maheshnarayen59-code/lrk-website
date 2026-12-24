import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

type CtaBandProps = {
  eyebrow?: string;
  title: ReactNode;
  description?: ReactNode;
  children?: ReactNode;
  className?: string;
};

/**
 * Deep-emerald conversion band used near the bottom of content pages.
 */
export function CtaBand({ eyebrow, title, description, children, className }: CtaBandProps) {
  return (
    <section className={cn("container-lrk", className)}>
      <div className="grain bg-forest-rich relative isolate overflow-hidden rounded-[2rem] px-6 py-14 text-ivory-50 sm:px-10 sm:py-16 lg:px-16 lg:py-20">
        <svg
          aria-hidden="true"
          viewBox="0 0 520 520"
          className="pointer-events-none absolute -right-24 -top-28 h-[26rem] w-[26rem] opacity-25 sm:right-[-4rem] lg:h-[34rem] lg:w-[34rem]"
          fill="none"
        >
          <circle cx="260" cy="260" r="240" stroke="#D9BD79" strokeWidth="1" />
          <circle cx="260" cy="260" r="184" stroke="#D9BD79" strokeWidth="1" strokeDasharray="2 8" />
          <circle cx="260" cy="260" r="120" stroke="#D9BD79" strokeWidth="1" />
        </svg>
        <div
          aria-hidden="true"
          className="absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-gold-400/70 to-transparent"
        />
        <div className="relative z-10 max-w-2xl">
          {eyebrow && <p className="eyebrow eyebrow-light">{eyebrow}</p>}
          <h2 className="title-lg mt-4 text-ivory-50">{title}</h2>
          {description && (
            <p className="lede mt-4 text-ivory-100/70">{description}</p>
          )}
          {children && <div className="mt-8 flex flex-wrap items-center gap-3">{children}</div>}
        </div>
      </div>
    </section>
  );
}
