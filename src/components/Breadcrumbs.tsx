import { ChevronRight, Home } from "lucide-react";
import Link from "next/link";
import { JsonLd } from "@/components/JsonLd";
import { breadcrumbJsonLd } from "@/lib/jsonld";
import { cn } from "@/lib/utils";

export type Crumb = { name: string; href: string };

type BreadcrumbsProps = {
  items: Crumb[];
  tone?: "dark" | "light";
  className?: string;
  /** Set false when the parent page emits its own BreadcrumbList JSON-LD. */
  withJsonLd?: boolean;
};

export function Breadcrumbs({ items, tone = "dark", className, withJsonLd = true }: BreadcrumbsProps) {
  const isLight = tone === "light";
  return (
    <>
      <nav aria-label="Breadcrumb" className={cn("min-w-0", className)}>
        <ol
          className={cn(
            "flex flex-wrap items-center gap-x-1.5 gap-y-1 text-[0.78rem] font-medium",
            isLight ? "text-ivory-100/60" : "text-ink-500",
          )}
        >
          <li className="flex items-center">
            <Link
              href="/"
              className={cn(
                "inline-flex items-center gap-1.5 rounded-full px-1 py-0.5 transition-colors",
                isLight ? "hover:text-gold-300" : "hover:text-emerald-700",
              )}
              aria-label="Home"
            >
              <Home className="h-3.5 w-3.5" aria-hidden="true" />
              <span className="hidden sm:inline">Home</span>
            </Link>
          </li>
          {items.map((item, index) => {
            const isLast = index === items.length - 1;
            return (
              <li key={item.href} className="flex min-w-0 items-center gap-1.5">
                <ChevronRight
                  className={cn("h-3.5 w-3.5 shrink-0", isLight ? "text-ivory-100/30" : "text-ink-300")}
                  aria-hidden="true"
                />
                {isLast ? (
                  <span
                    aria-current="page"
                    className={cn(
                      "line-clamp-1 max-w-[16rem] font-semibold sm:max-w-sm",
                      isLight ? "text-gold-200" : "text-forest-900",
                    )}
                  >
                    {item.name}
                  </span>
                ) : (
                  <Link
                    href={item.href}
                    className={cn(
                      "rounded-full px-1 py-0.5 transition-colors",
                      isLight ? "hover:text-gold-300" : "hover:text-emerald-700",
                    )}
                  >
                    {item.name}
                  </Link>
                )}
              </li>
            );
          })}
        </ol>
      </nav>
      {withJsonLd && (
        <JsonLd data={breadcrumbJsonLd([{ name: "Home", href: "/" }, ...items])} />
      )}
    </>
  );
}
