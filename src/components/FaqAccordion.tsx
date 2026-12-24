import type { Faq } from "@/data/faqs";
import { JsonLd } from "@/components/JsonLd";
import { faqJsonLd } from "@/lib/jsonld";
import { cn } from "@/lib/utils";

type FaqAccordionProps = {
  faqs: readonly Faq[];
  /** Unique per page so exclusive-open groups do not clash. */
  name: string;
  className?: string;
  withJsonLd?: boolean;
};

/**
 * Native <details>/<summary> accordion: works without JavaScript, is keyboard
 * accessible and opens the first item by default.
 */
export function FaqAccordion({ faqs, name, className, withJsonLd = true }: FaqAccordionProps) {
  return (
    <div className={cn("space-y-3", className)}>
      {faqs.map((faq, index) => (
        <details
          key={faq.question}
          name={name}
          open={index === 0}
          className="group rounded-2xl border border-line bg-card px-5 transition-colors duration-300 open:border-gold-400/70 open:bg-ivory-50 hover:border-gold-400/60 sm:px-6"
        >
          <summary className="flex cursor-pointer list-none items-center justify-between gap-4 py-5 text-left font-display text-[0.98rem] font-bold tracking-[-0.015em] text-forest-900 marker:hidden sm:text-[1.05rem]">
            <span>{faq.question}</span>
            <span
              aria-hidden="true"
              className="relative flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-line bg-ivory-100 text-forest-900 transition-all duration-300 group-open:rotate-45 group-open:border-emerald-800 group-open:bg-emerald-800 group-open:text-gold-300"
            >
              <span className="absolute h-[1.5px] w-3.5 rounded-full bg-current" />
              <span className="absolute h-3.5 w-[1.5px] rounded-full bg-current" />
            </span>
          </summary>
          <div className="pb-5 pr-6 text-[0.92rem] leading-relaxed text-ink-600 sm:pr-10 sm:text-[0.95rem]">
            {faq.answer}
          </div>
        </details>
      ))}
      {withJsonLd && <JsonLd data={faqJsonLd(faqs)} />}
    </div>
  );
}
