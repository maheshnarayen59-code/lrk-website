"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { AlertCircle, CheckCircle2, Loader2, Send } from "lucide-react";
import { WhatsAppHandoff } from "@/components/WhatsAppHandoff";
import { site } from "@/data/site";
import {
  buildEnquiryMessage,
  EMPTY_ENQUIRY,
  ENQUIRY_SUBJECTS,
  FIELD_LIMITS,
  hasErrors,
  isLikelySpam,
  validateEnquiry,
  type EnquirySubject,
  type EnquiryValues,
  type FieldErrors,
} from "@/lib/validation";
import { buildWhatsAppUrl, mailtoLink } from "@/lib/whatsapp";
import { cn } from "@/lib/utils";

/** Optional form backend. Empty string / undefined → WhatsApp handoff mode. */
const ENQUIRY_ENDPOINT = (process.env.NEXT_PUBLIC_ENQUIRY_ENDPOINT ?? "").trim();

type Status = "idle" | "sending" | "handoff" | "sent" | "error";

type EnquiryFormProps = {
  product?: { name: string; code?: string };
  defaultSubject?: EnquirySubject;
  /** Optional starting message (e.g. prefilled from a link's query string). */
  initialMessage?: string;
  formId?: string;
  title?: string;
  description?: string;
  className?: string;
};

export function EnquiryForm({
  product,
  defaultSubject,
  initialMessage,
  formId = "enquiry",
  title = "Send an enquiry",
  description = "Share a few details and our team will help with current price, availability and delivery. Fields marked * are required.",
  className,
}: EnquiryFormProps) {
  const productLabel = product
    ? `${product.name}${product.code ? ` (Code ${product.code})` : ""}`
    : undefined;

  const initialValues = useMemo<EnquiryValues>(
    () => ({
      ...EMPTY_ENQUIRY,
      subject: product ? "product" : (defaultSubject ?? "general"),
      message: initialMessage ? initialMessage.slice(0, FIELD_LIMITS.message.max) : "",
    }),
    [product, defaultSubject, initialMessage],
  );

  const [values, setValues] = useState<EnquiryValues>(() => ({ ...initialValues }));
  const [errors, setErrors] = useState<FieldErrors<keyof EnquiryValues>>({});
  const [status, setStatus] = useState<Status>("idle");
  const [formError, setFormError] = useState("");
  const [handoff, setHandoff] = useState<{ message: string; whatsappUrl: string; emailHref: string } | null>(null);

  // 0 until mounted; the timer starts in the effect so render stays pure.
  const startedAt = useRef<number>(0);
  const resultRef = useRef<HTMLDivElement>(null);
  const fieldRefs = useRef<Partial<Record<keyof EnquiryValues, HTMLElement | null>>>({});

  useEffect(() => {
    startedAt.current = Date.now();
  }, []);

  // Move keyboard focus to the result panel once a handoff / success state appears.
  useEffect(() => {
    if (status === "handoff" || status === "sent") {
      resultRef.current?.focus({ preventScroll: false });
    }
  }, [status]);

  function update<K extends keyof EnquiryValues>(key: K, value: EnquiryValues[K]) {
    setValues((current) => ({ ...current, [key]: value }));
    setErrors((current) => {
      if (!current[key]) return current;
      const next = { ...current };
      delete next[key];
      return next;
    });
    if (status === "handoff" || status === "error") {
      setStatus("idle");
      setFormError("");
    }
  }

  function resetForNext() {
    setValues({ ...initialValues, website: "" });
    setErrors({});
    setHandoff(null);
    setFormError("");
    setStatus("idle");
    startedAt.current = Date.now();
  }

  function focusFirstError(nextErrors: FieldErrors<keyof EnquiryValues>) {
    const order: Array<keyof EnquiryValues> = [
      "name",
      "phone",
      "email",
      "subject",
      "message",
      "product",
      "website",
    ];
    const firstKey = order.find((key) => nextErrors[key]);
    if (!firstKey) return;
    const el = fieldRefs.current[firstKey];
    el?.focus();
  }

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setFormError("");

    const nextErrors = validateEnquiry({ ...values, product: productLabel });
    setErrors(nextErrors);
    if (hasErrors(nextErrors)) {
      focusFirstError(nextErrors);
      return;
    }

    // Spam guard runs once the fields themselves look complete, so a genuine
    // visitor who clicks too quickly still sees useful field feedback first.
    const elapsedMs = startedAt.current > 0 ? Date.now() - startedAt.current : 0;
    if (isLikelySpam({ honeypot: values.website, elapsedMs })) {
      setStatus("error");
      setFormError(
        "We could not submit this form. Please wait a moment, check your details and try again — or reach us directly on WhatsApp.",
      );
      return;
    }

    if (ENQUIRY_ENDPOINT) {
      setStatus("sending");
      try {
        const payload = {
          formType: product ? "product-enquiry" : "enquiry",
          name: values.name.trim(),
          phone: values.phone.trim(),
          email: values.email.trim(),
          subject: values.subject,
          subjectLabel:
            ENQUIRY_SUBJECTS.find((s) => s.value === values.subject)?.label ?? values.subject,
          product: productLabel ?? null,
          message: values.message.trim(),
          page: typeof window !== "undefined" ? window.location.pathname : "",
          submittedAt: new Date().toISOString(),
        };
        const response = await fetch(ENQUIRY_ENDPOINT, {
          method: "POST",
          headers: { "Content-Type": "application/json", Accept: "application/json" },
          body: JSON.stringify(payload),
        });
        if (!response.ok) throw new Error(`Enquiry endpoint responded with ${response.status}`);
        setStatus("sent");
      } catch {
        setStatus("error");
        setFormError(
          `We could not send your enquiry right now. Please try again, or contact us directly on WhatsApp at ${site.phones[0].label} or by email at ${site.email}.`,
        );
      }
      return;
    }

    // No backend configured: prepare the message and hand off to WhatsApp.
    const message = buildEnquiryMessage({ ...values, product: productLabel });
    const whatsappUrl = buildWhatsAppUrl(message);
    const emailHref = mailtoLink(
      `Website enquiry — ${ENQUIRY_SUBJECTS.find((s) => s.value === values.subject)?.label ?? "General"}`,
      message,
    );
    setHandoff({ message, whatsappUrl, emailHref });
    setStatus("handoff");
  }

  const messageCount = values.message.length;

  return (
    <div className={cn("card-surface p-6 sm:p-8", className)}>
      <div className="flex items-start justify-between gap-4">
        <div>
          <p className="eyebrow eyebrow-plain text-[0.64rem]">
            {product ? "Product enquiry" : "Enquiry form"}
          </p>
          <h3 className="mt-2.5 font-display text-[1.55rem] font-bold leading-tight tracking-[-0.025em] text-forest-900">
            {title}
          </h3>
          <p className="mt-2.5 max-w-xl text-[0.9rem] leading-relaxed text-ink-600">{description}</p>
        </div>
      </div>

      {status === "sent" ? (
        <div
          ref={resultRef}
          tabIndex={-1}
          role="status"
          aria-live="polite"
          className="mt-7 rounded-2xl border border-success/25 bg-success-soft p-6 outline-none sm:p-7"
        >
          <span className="flex h-12 w-12 items-center justify-center rounded-full bg-emerald-800 text-gold-300">
            <CheckCircle2 className="h-6 w-6" aria-hidden="true" />
          </span>
          <h4 className="mt-4 font-display text-xl font-bold text-forest-900">
            Thank you — your enquiry has been sent.
          </h4>
          <p className="mt-2 max-w-lg text-[0.92rem] leading-relaxed text-ink-700">
            Our team will get back to you using the phone number or email address you provided. For
            anything urgent, call or message us on WhatsApp at {site.phones[0].label}.
          </p>
          <button type="button" onClick={resetForNext} className="btn btn-outline-dark btn-sm mt-5">
            Send another enquiry
          </button>
        </div>
      ) : status === "handoff" && handoff ? (
        <div ref={resultRef} tabIndex={-1} className="mt-7 outline-none">
          <WhatsAppHandoff
            message={handoff.message}
            whatsappUrl={handoff.whatsappUrl}
            emailHref={handoff.emailHref}
            onEdit={() => setStatus("idle")}
          />
        </div>
      ) : (
        <form onSubmit={handleSubmit} noValidate className="mt-7" aria-describedby={`${formId}-form-note`}>
          {status === "error" && formError && (
            <div
              role="alert"
              className="mb-6 flex items-start gap-3 rounded-2xl border border-danger/25 bg-danger-soft px-4 py-3.5 text-[0.88rem] leading-relaxed text-danger"
            >
              <AlertCircle className="mt-0.5 h-4.5 w-4.5 shrink-0" aria-hidden="true" />
              <p>{formError}</p>
            </div>
          )}

          {product && (
            <div className="mb-6 flex flex-wrap items-center gap-x-3 gap-y-1.5 rounded-2xl border border-gold-400/50 bg-gold-100/50 px-4 py-3.5">
              <span className="font-display text-[0.64rem] font-extrabold uppercase tracking-[0.18em] text-gold-700">
                Enquiring about
              </span>
              <span className="font-display text-[0.92rem] font-bold text-forest-900">
                {product.name}
              </span>
              {product.code && (
                <span className="rounded-full border border-line-strong bg-ivory-50 px-2.5 py-0.5 text-[0.7rem] font-semibold text-ink-600">
                  Code {product.code}
                </span>
              )}
            </div>
          )}

          {/* Honeypot — hidden from people and assistive technology */}
          <div className="absolute -left-[9999px] top-auto h-px w-px overflow-hidden" aria-hidden="true">
            <label htmlFor={`${formId}-website`}>Leave this field empty</label>
            <input
              ref={(el) => {
                fieldRefs.current.website = el;
              }}
              id={`${formId}-website`}
              name="website"
              type="text"
              tabIndex={-1}
              autoComplete="off"
              value={values.website ?? ""}
              onChange={(e) => update("website", e.target.value)}
            />
          </div>

          <div className="grid gap-5 sm:grid-cols-2">
            {/* Name */}
            <div>
              <label htmlFor={`${formId}-name`} className="field-label">
                <span>
                  Full name <span className="text-gold-700">*</span>
                </span>
              </label>
              <input
                ref={(el) => {
                  fieldRefs.current.name = el;
                }}
                id={`${formId}-name`}
                name="name"
                type="text"
                autoComplete="name"
                maxLength={FIELD_LIMITS.name.max}
                value={values.name}
                onChange={(e) => update("name", e.target.value)}
                placeholder="e.g. Priya Sharma"
                aria-required="true"
                aria-invalid={errors.name ? "true" : undefined}
                aria-describedby={errors.name ? `${formId}-name-error` : undefined}
                className="field-input"
              />
              {errors.name && (
                <p id={`${formId}-name-error`} className="field-error">
                  <AlertCircle className="mt-0.5 h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                  {errors.name}
                </p>
              )}
            </div>

            {/* Phone */}
            <div>
              <label htmlFor={`${formId}-phone`} className="field-label">
                <span>
                  Phone / WhatsApp <span className="text-gold-700">*</span>
                </span>
              </label>
              <input
                ref={(el) => {
                  fieldRefs.current.phone = el;
                }}
                id={`${formId}-phone`}
                name="phone"
                type="tel"
                inputMode="tel"
                autoComplete="tel"
                value={values.phone}
                onChange={(e) => update("phone", e.target.value)}
                placeholder="e.g. 90325 19502 or +91 90325 19502"
                aria-required="true"
                aria-invalid={errors.phone ? "true" : undefined}
                aria-describedby={errors.phone ? `${formId}-phone-error` : `${formId}-phone-hint`}
                className="field-input"
              />
              {errors.phone ? (
                <p id={`${formId}-phone-error`} className="field-error">
                  <AlertCircle className="mt-0.5 h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                  {errors.phone}
                </p>
              ) : (
                <p id={`${formId}-phone-hint`} className="field-hint">
                  We use this only to respond to your enquiry.
                </p>
              )}
            </div>

            {/* Email */}
            <div>
              <label htmlFor={`${formId}-email`} className="field-label">
                <span>Email</span>
                <span className="optional">Optional</span>
              </label>
              <input
                ref={(el) => {
                  fieldRefs.current.email = el;
                }}
                id={`${formId}-email`}
                name="email"
                type="email"
                inputMode="email"
                autoComplete="email"
                maxLength={FIELD_LIMITS.email.max}
                value={values.email}
                onChange={(e) => update("email", e.target.value)}
                placeholder="you@example.com"
                aria-invalid={errors.email ? "true" : undefined}
                aria-describedby={errors.email ? `${formId}-email-error` : undefined}
                className="field-input"
              />
              {errors.email && (
                <p id={`${formId}-email-error`} className="field-error">
                  <AlertCircle className="mt-0.5 h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                  {errors.email}
                </p>
              )}
            </div>

            {/* Subject or fixed product */}
            <div>
              {product ? (
                <>
                  <span className="field-label">
                    <span>Subject</span>
                  </span>
                  <div className="flex min-h-12 items-center rounded-[0.9rem] border border-line bg-ivory-100/70 px-3.5 text-[0.9rem] font-medium text-ink-700">
                    Product enquiry
                  </div>
                </>
              ) : (
                <>
                  <label htmlFor={`${formId}-subject`} className="field-label">
                    <span>
                      What is this about? <span className="text-gold-700">*</span>
                    </span>
                  </label>
                  <select
                    ref={(el) => {
                      fieldRefs.current.subject = el;
                    }}
                    id={`${formId}-subject`}
                    name="subject"
                    value={values.subject}
                    onChange={(e) => update("subject", e.target.value)}
                    aria-required="true"
                    aria-invalid={errors.subject ? "true" : undefined}
                    aria-describedby={errors.subject ? `${formId}-subject-error` : undefined}
                    className="field-input"
                  >
                    {ENQUIRY_SUBJECTS.map((subject) => (
                      <option key={subject.value} value={subject.value}>
                        {subject.label}
                      </option>
                    ))}
                  </select>
                  {errors.subject && (
                    <p id={`${formId}-subject-error`} className="field-error">
                      <AlertCircle className="mt-0.5 h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                      {errors.subject}
                    </p>
                  )}
                </>
              )}
            </div>

            {/* Message */}
            <div className="sm:col-span-2">
              <label htmlFor={`${formId}-message`} className="field-label">
                <span>
                  Your message <span className="text-gold-700">*</span>
                </span>
                <span
                  className={cn(
                    "optional tabular-nums",
                    messageCount > FIELD_LIMITS.message.max && "text-danger",
                  )}
                >
                  {messageCount}/{FIELD_LIMITS.message.max}
                </span>
              </label>
              <textarea
                ref={(el) => {
                  fieldRefs.current.message = el;
                }}
                id={`${formId}-message`}
                name="message"
                rows={4}
                maxLength={FIELD_LIMITS.message.max + 200}
                value={values.message}
                onChange={(e) => update("message", e.target.value)}
                placeholder={
                  product
                    ? "Tell us the quantity you need, your delivery PIN code if you are in Hyderabad, or any questions about this product."
                    : "Tell us which products or catalogue codes you are interested in, the quantity, and your location."
                }
                aria-required="true"
                aria-invalid={errors.message ? "true" : undefined}
                aria-describedby={errors.message ? `${formId}-message-error` : undefined}
                className="field-input"
              />
              {errors.message && (
                <p id={`${formId}-message-error`} className="field-error">
                  <AlertCircle className="mt-0.5 h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                  {errors.message}
                </p>
              )}
            </div>
          </div>

          <div className="mt-6 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <p id={`${formId}-form-note`} className="max-w-md text-[0.8rem] leading-relaxed text-ink-500">
              {ENQUIRY_ENDPOINT
                ? "Your details are sent securely to our team so we can respond to this enquiry."
                : "This form does not send anything on its own. On the next step you can open WhatsApp with your message ready to review and send yourself."}
            </p>
            <button type="submit" disabled={status === "sending"} className="btn btn-primary btn-lg shrink-0">
              {status === "sending" ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                  Sending…
                </>
              ) : (
                <>
                  {ENQUIRY_ENDPOINT ? "Send enquiry" : "Prepare my enquiry"}
                  <Send className="h-4 w-4" aria-hidden="true" />
                </>
              )}
            </button>
          </div>
        </form>
      )}
    </div>
  );
}
