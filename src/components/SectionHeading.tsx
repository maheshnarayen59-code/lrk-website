import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

type SectionHeadingProps = {
  eyebrow?: string;
  title: ReactNode;
  description?: ReactNode;
  align?: "left" | "center";
  tone?: "dark" | "light";
  action?: ReactNode;
  className?: string;
  as?: "h2" | "h3";
};

export function SectionHeading({
  eyebrow,
  title,
  description,
  align = "left",
  tone = "dark",
  action,
  className,
  as: Heading = "h2",
}: SectionHeadingProps) {
  const isLight = tone === "light";
  return (
    <div
      className={cn(
        "flex flex-col gap-6",
        align === "center" ? "items-center text-center" : "md:flex-row md:items-end md:justify-between",
        className,
      )}
    >
      <div className={cn("max-w-2xl", align === "center" && "flex flex-col items-center")}>
        {eyebrow && (
          <p className={cn("eyebrow", isLight && "eyebrow-light", align === "center" && "eyebrow-plain")}>
            {eyebrow}
          </p>
        )}
        <Heading
          className={cn(
            "title-lg mt-4",
            isLight ? "text-ivory-50" : "text-forest-900",
            align === "center" && "mx-auto",
          )}
        >
          {title}
        </Heading>
        {description && (
          <p
            className={cn(
              "lede mt-4",
              isLight ? "text-ivory-100/72" : "text-ink-600",
              align === "center" && "mx-auto",
            )}
          >
            {description}
          </p>
        )}
      </div>
      {action && (
        <div className={cn("shrink-0", align === "center" && "mt-1")}>{action}</div>
      )}
    </div>
  );
}
