import type { ReactNode } from "react";
import { WhatsAppIcon } from "@/components/icons";
import { cn } from "@/lib/utils";

type Variant = "gold" | "whatsapp" | "primary" | "outline-light" | "outline-dark" | "light";
type Size = "sm" | "md" | "lg";

const variantClass: Record<Variant, string> = {
  gold: "btn-gold",
  whatsapp: "btn-whatsapp",
  primary: "btn-primary",
  "outline-light": "btn-outline-light",
  "outline-dark": "btn-outline-dark",
  light: "btn-light",
};

const sizeClass: Record<Size, string> = {
  sm: "btn-sm",
  md: "",
  lg: "btn-lg",
};

type WhatsAppButtonProps = {
  href: string;
  children: ReactNode;
  variant?: Variant;
  size?: Size;
  className?: string;
  /** Accessible label override when the visible text is short. */
  ariaLabel?: string;
  iconClassName?: string;
};

/**
 * External WhatsApp link. Always opens wa.me in a new tab with a pre-filled
 * message — the visitor reviews and presses Send in WhatsApp themselves.
 */
export function WhatsAppButton({
  href,
  children,
  variant = "whatsapp",
  size = "md",
  className,
  ariaLabel,
  iconClassName,
}: WhatsAppButtonProps) {
  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      aria-label={ariaLabel}
      className={cn("btn group", variantClass[variant], sizeClass[size], className)}
    >
      <WhatsAppIcon
        className={cn(
          "h-[1.15rem] w-[1.15rem] shrink-0 transition-transform duration-300 group-hover:scale-110",
          iconClassName,
        )}
      />
      <span>{children}</span>
    </a>
  );
}
