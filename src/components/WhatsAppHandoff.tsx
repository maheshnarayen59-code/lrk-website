"use client";

import { useState } from "react";
import { ArrowUpRight, Check, Copy, Mail, PencilLine, ShieldAlert } from "lucide-react";
import { WhatsAppIcon } from "@/components/icons";

type WhatsAppHandoffProps = {
  message: string;
  whatsappUrl: string;
  emailHref?: string;
  onEdit?: () => void;
  editLabel?: string;
  /** Optional extra sentence under the action buttons. */
  footnote?: string;
};

/**
 * Honest fallback when no form backend is configured: the enquiry has only
 * been prepared in the browser. The visitor reviews it, opens WhatsApp and
 * presses Send themselves. Nothing is ever reported as sent here.
 */
export function WhatsAppHandoff({
  message,
  whatsappUrl,
  emailHref,
  onEdit,
  editLabel = "Edit my details",
  footnote,
}: WhatsAppHandoffProps) {
  const [copied, setCopied] = useState(false);
  const [copyError, setCopyError] = useState(false);

  async function copyMessage() {
    setCopyError(false);
    try {
      if (navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(message);
        setCopied(true);
        window.setTimeout(() => setCopied(false), 2500);
      } else {
        setCopyError(true);
      }
    } catch {
      setCopyError(true);
    }
  }

  return (
    <div
      role="status"
      aria-live="polite"
      className="relative overflow-hidden rounded-[1.5rem] border border-gold-400/60 bg-gradient-to-b from-gold-100/70 via-ivory-50 to-ivory-50 p-6 shadow-soft sm:p-8"
    >
      <div
        aria-hidden="true"
        className="absolute inset-x-0 top-0 h-1 bg-gradient-to-r from-emerald-800 via-gold-400 to-emerald-800"
      />
      <div className="flex items-start gap-4">
        <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-emerald-800 text-gold-300">
          <ShieldAlert className="h-5 w-5" aria-hidden="true" />
        </span>
        <div>
          <p className="eyebrow eyebrow-plain text-[0.64rem]">One more step</p>
          <h3 className="mt-2 font-display text-[1.35rem] font-bold leading-tight tracking-[-0.02em] text-forest-900 sm:text-[1.5rem]">
            Your message is ready — it has not been sent yet.
          </h3>
          <p className="mt-2.5 max-w-xl text-[0.9rem] leading-relaxed text-ink-700">
            Tap <strong className="font-semibold text-forest-900">Open WhatsApp with this message</strong>,
            check the prepared text in WhatsApp and press <strong className="font-semibold text-forest-900">Send</strong>.
            Nothing leaves this page until you send it in WhatsApp.
          </p>
        </div>
      </div>

      <div className="mt-6 rounded-2xl border border-line bg-white/80 p-4 sm:p-5">
        <p className="font-display text-[0.62rem] font-extrabold uppercase tracking-[0.2em] text-gold-700">
          Your prepared message
        </p>
        <p className="mt-3 whitespace-pre-wrap break-words text-[0.86rem] leading-relaxed text-ink-800">
          {message}
        </p>
      </div>

      <div className="mt-6 flex flex-wrap items-center gap-2.5">
        <a
          href={whatsappUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="btn btn-whatsapp btn-lg"
        >
          <WhatsAppIcon className="h-[1.2rem] w-[1.2rem]" />
          Open WhatsApp with this message
          <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
        </a>
        <button type="button" onClick={copyMessage} className="btn btn-light">
          {copied ? (
            <>
              <Check className="h-4 w-4 text-emerald-700" aria-hidden="true" />
              Copied
            </>
          ) : (
            <>
              <Copy className="h-4 w-4" aria-hidden="true" />
              Copy message
            </>
          )}
        </button>
        {emailHref && (
          <a href={emailHref} className="btn btn-light">
            <Mail className="h-4 w-4" aria-hidden="true" />
            Open as email instead
          </a>
        )}
        {onEdit && (
          <button type="button" onClick={onEdit} className="btn btn-outline-dark">
            <PencilLine className="h-4 w-4" aria-hidden="true" />
            {editLabel}
          </button>
        )}
      </div>

      {copyError && (
        <p className="mt-3 text-[0.8rem] text-danger" role="alert">
          Copying is not available in this browser. Please select the message text above and copy it
          manually.
        </p>
      )}

      <p className="mt-4 text-[0.78rem] leading-relaxed text-ink-500">
        {footnote
          ? footnote
          : "This form is not connected to a message server, so nothing was transmitted by this website. If WhatsApp does not open, call or email us using the details on the Contact page."}
      </p>
    </div>
  );
}
