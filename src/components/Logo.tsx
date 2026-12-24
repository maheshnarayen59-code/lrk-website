import Image from "next/image";
import Link from "next/link";
import { cn } from "@/lib/utils";

type LogoProps = {
  variant?: "dark" | "light";
  className?: string;
  /** Hide the "LRK" wordmark and show the emblem only. */
  markOnly?: boolean;
};

/**
 * Brand lockup: the real LRK emblem plus the business name.
 * `dark` = for light backgrounds (dark text); `light` = for dark backgrounds.
 */
export function Logo({ variant = "dark", className, markOnly = false }: LogoProps) {
  const isLight = variant === "light";

  return (
    <Link
      href="/"
      aria-label="LRK Acupressure Healthcare Systems — Home"
      className={cn(
        "group inline-flex items-center gap-3 rounded-full focus-visible:outline-offset-4",
        className,
      )}
    >
      <span
        className={cn(
          "relative h-11 w-11 shrink-0 overflow-hidden rounded-full ring-2 transition-transform duration-300 group-hover:scale-[1.04]",
          isLight ? "ring-gold-400/50" : "ring-gold-500/60",
        )}
      >
        <Image
          src="/images/brand/lrk-logo-mark-256.png"
          alt=""
          width={88}
          height={88}
          className="h-full w-full scale-[1.04] object-cover"
          priority
        />
      </span>
      {!markOnly && (
        <span className="flex flex-col leading-none">
          <span
            className={cn(
              "font-display text-[1.15rem] font-extrabold tracking-[0.08em]",
              isLight ? "text-ivory-50" : "text-forest-900",
            )}
          >
            LRK
          </span>
          <span
            className={cn(
              "mt-1 font-display text-[0.6rem] font-bold uppercase tracking-[0.19em]",
              isLight ? "text-gold-300/90" : "text-gold-700",
            )}
          >
            Acupressure Healthcare
          </span>
          <span
            className={cn(
              "mt-0.5 font-display text-[0.55rem] font-semibold uppercase tracking-[0.32em]",
              isLight ? "text-ivory-100/60" : "text-ink-500",
            )}
          >
            Systems · Hyderabad
          </span>
        </span>
      )}
    </Link>
  );
}
