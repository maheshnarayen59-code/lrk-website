import { FileClock, ShieldAlert } from "lucide-react";
import { cn } from "@/lib/utils";

type PolicyPendingNoticeProps = {
  /** Policy-specific status sentence, e.g. `policy.statusNote`. */
  note: string;
  /** Headline sentence shown on every pending policy. */
  message: string;
  className?: string;
};

/**
 * Honest "being finalised" banner shown at the top of every policy that has
 * not yet been approved by the owner. The policy pages are also noindex until
 * `approved` flips to true.
 */
export function PolicyPendingNotice({ note, message, className }: PolicyPendingNoticeProps) {
  return (
    <div
      role="note"
      className={cn(
        "relative overflow-hidden rounded-[1.5rem] border border-gold-400/60 bg-gradient-to-br from-gold-100/80 via-ivory-50 to-ivory-50 p-5 shadow-card sm:p-6",
        className,
      )}
    >
      <div
        aria-hidden="true"
        className="absolute inset-y-0 left-0 w-1 bg-gradient-to-b from-emerald-800 via-gold-400 to-emerald-800"
      />
      <div className="flex items-start gap-4">
        <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-emerald-800 text-gold-300">
          <ShieldAlert className="h-5 w-5" aria-hidden="true" />
        </span>
        <div className="min-w-0">
          <p className="inline-flex items-center gap-1.5 rounded-full border border-gold-500/40 bg-ivory-50/80 px-2.5 py-1 font-display text-[0.6rem] font-extrabold uppercase tracking-[0.16em] text-gold-700">
            <FileClock className="h-3 w-3" aria-hidden="true" />
            Pending owner approval
          </p>
          <h2 className="mt-3 font-display text-[1.12rem] font-bold leading-snug tracking-[-0.015em] text-forest-900 sm:text-[1.2rem]">
            {message}
          </h2>
          <p className="mt-2 max-w-2xl text-[0.88rem] leading-relaxed text-ink-700">{note}</p>
        </div>
      </div>
    </div>
  );
}
