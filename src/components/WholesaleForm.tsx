"use client";

import { useEffect, useRef, useState } from "react";
import { AlertCircle, CheckCircle2, Loader2, Send } from "lucide-react";
import { WhatsAppHandoff } from "@/components/WhatsAppHandoff";
import { site } from "@/data/site";
import {
  BUYER_TYPES,
  buildWholesaleMessage,
  EMPTY_WHOLESALE,
  FIELD_LIMITS,
  hasErrors,
  isLikelySpam,
  validateWholesale,
  type FieldErrors,
  type WholesaleValues,
} from "@/lib/validation";
import { buildWhatsAppUrl, mailtoLink } from "@/lib/whatsapp";

/** Optional form backend. Empty string / undefined → WhatsApp handoff mode. */
const ENQUIRY_ENDPOINT = (process.env.NEXT_PUBLIC_ENQUIRY_ENDPOINT ?? "").trim();

type Status = "idle" | "sending" | "handoff" | "sent" | "error";
type WholesaleField = keyof WholesaleValues;

export function WholesaleForm() {
  const [values, setValues] = useState<WholesaleValues>(() => ({ ...EMPTY_WHOLESALE }));
  const [errors, setErrors] = useState<FieldErrors<WholesaleField>>({});
  const [status, setStatus] = useState<Status>("idle");
  const [formError, setFormError] = useState("");
  const [handoff, setHandoff] = useState<{ message: string; whatsappUrl: string; emailHref: string } | null>(null);

  // 0 until mounted; the timer starts in the effect so render stays pure.
  const startedAt = useRef<number>(0);
  const resultRef = useRef<HTMLDivElement>(null);
  const fieldRefs = useRef<Partial<Record<WholesaleField, HTMLElement | null>>>({});

  useEffect(() => {
    startedAt.current = Date.now();
  }, []);

  useEffect(() => {
    if (status === "handoff" || status === "sent") {
      resultRef.current?.focus({ preventScroll: false });
    }
  }, [status]);

  function update<K extends WholesaleField>(key: K, value: WholesaleValues[K]) {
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
    setValues({ ...EMPTY_WHOLESALE, website: "" });
    setErrors({});
    setHandoff(null);
    setFormError("");
    setStatus("idle");
    startedAt.current = Date.now();
  }

  function focusFirstError(nextErrors: FieldErrors<WholesaleField>) {
    const order: WholesaleField[] = [
      "name",
      "phone",
      "email",
      "businessName",
      "buyerType",
      "city",
      "state",
      "products",
      "message",
      "website",
    ];
    const firstKey = order.find((key) => nextErrors[key]);
    if (firstKey) fieldRefs.current[firstKey]?.focus();
  }

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setFormError("");

    const nextErrors = validateWholesale(values);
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
          formType: "wholesale-enquiry",
          name: values.name.trim(),
          businessName: values.businessName.trim(),
          buyerType: values.buyerType,
          phone: values.phone.trim(),
          email: values.email.trim(),
          city: values.city.trim(),
          state: values.state.trim(),
          products: values.products.trim(),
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
          `We could not send your wholesale enquiry right now. Please try again, or contact us directly on WhatsApp at ${site.phones[0].label} or by email at ${site.email}.`,
        );
      }
      return;
    }

    const message = buildWholesaleMessage(values);
    const whatsappUrl = buildWhatsAppUrl(message);
    const emailHref = mailtoLink("Wholesale / bulk enquiry — LRK Acupressure Healthcare Systems", message);
    setHandoff({ message, whatsappUrl, emailHref });
    setStatus("handoff");
  }

  return (
    <div className="card-surface p-6 sm:p-8">
      <p className="eyebrow eyebrow-plain text-[0.64rem]">Wholesale enquiry</p>
      <h3 className="mt-2.5 font-display text-[1.55rem] font-bold leading-tight tracking-[-0.025em] text-forest-900">
        Tell us what you need
      </h3>
      <p className="mt-2.5 max-w-xl text-[0.9rem] leading-relaxed text-ink-600">
        Share your product list with catalogue codes where possible, along with an idea of quantities.
        Our team will confirm current pricing and availability. Fields marked * are required.
      </p>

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
            Thank you — your wholesale enquiry has been sent.
          </h4>
          <p className="mt-2 max-w-lg text-[0.92rem] leading-relaxed text-ink-700">
            Our team will review your list and get back to you on the phone number or email address
            you provided. For anything urgent, message us on WhatsApp at {site.phones[0].label}.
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
            footnote="This form is not connected to a message server, so nothing was transmitted by this website. After you press Send in WhatsApp, our team will receive your list and respond with pricing and availability."
          />
        </div>
      ) : (
        <form onSubmit={handleSubmit} noValidate className="mt-7" aria-describedby="wholesale-form-note">
          {status === "error" && formError && (
            <div
              role="alert"
              className="mb-6 flex items-start gap-3 rounded-2xl border border-danger/25 bg-danger-soft px-4 py-3.5 text-[0.88rem] leading-relaxed text-danger"
            >
              <AlertCircle className="mt-0.5 h-4.5 w-4.5 shrink-0" aria-hidden="true" />
              <p>{formError}</p>
            </div>
          )}

          <div className="absolute -left-[9999px] top-auto h-px w-px overflow-hidden" aria-hidden="true">
            <label htmlFor="wholesale-website">Leave this field empty</label>
            <input
              ref={(el) => {
                fieldRefs.current.website = el;
              }}
              id="wholesale-website"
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
              <label htmlFor="wholesale-name" className="field-label">
                <span>
                  Full name <span className="text-gold-700">*</span>
                </span>
              </label>
              <input
                ref={(el) => {
                  fieldRefs.current.name = el;
                }}
                id="wholesale-name"
                name="name"
                type="text"
                autoComplete="name"
                maxLength={FIELD_LIMITS.name.max}
                value={values.name}
                onChange={(e) => update("name", e.target.value)}
                placeholder="Your name"
                aria-required="true"
                aria-invalid={errors.name ? "true" : undefined}
                aria-describedby={errors.name ? "wholesale-name-error" : undefined}
                className="field-input"
              />
              {errors.name && (
                <p id="wholesale-name-error" className="field-error">
                  <AlertCircle className="mt-0.5 h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                  {errors.name}
                </p>
              )}
            </div>

            {/* Business */}
            <div>
              <label htmlFor="wholesale-business" className="field-label">
                <span>Business / clinic name</span>
                <span className="optional">Optional</span>
              </label>
              <input
                ref={(el) => {
                  fieldRefs.current.businessName = el;
                }}
                id="wholesale-business"
                name="businessName"
                type="text"
                autoComplete="organization"
                maxLength={120}
                value={values.businessName}
                onChange={(e) => update("businessName", e.target.value)}
                placeholder="e.g. Sanjeevani Therapy Centre"
                aria-invalid={errors.businessName ? "true" : undefined}
                className="field-input"
              />
            </div>

            {/* Phone */}
            <div>
              <label htmlFor="wholesale-phone" className="field-label">
                <span>
                  Phone / WhatsApp <span className="text-gold-700">*</span>
                </span>
              </label>
              <input
                ref={(el) => {
                  fieldRefs.current.phone = el;
                }}
                id="wholesale-phone"
                name="phone"
                type="tel"
                inputMode="tel"
                autoComplete="tel"
                value={values.phone}
                onChange={(e) => update("phone", e.target.value)}
                placeholder="e.g. +91 90325 19502"
                aria-required="true"
                aria-invalid={errors.phone ? "true" : undefined}
                aria-describedby={errors.phone ? "wholesale-phone-error" : undefined}
                className="field-input"
              />
              {errors.phone && (
                <p id="wholesale-phone-error" className="field-error">
                  <AlertCircle className="mt-0.5 h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                  {errors.phone}
                </p>
              )}
            </div>

            {/* Email */}
            <div>
              <label htmlFor="wholesale-email" className="field-label">
                <span>Email</span>
                <span className="optional">Optional</span>
              </label>
              <input
                ref={(el) => {
                  fieldRefs.current.email = el;
                }}
                id="wholesale-email"
                name="email"
                type="email"
                inputMode="email"
                autoComplete="email"
                maxLength={FIELD_LIMITS.email.max}
                value={values.email}
                onChange={(e) => update("email", e.target.value)}
                placeholder="you@example.com"
                aria-invalid={errors.email ? "true" : undefined}
                aria-describedby={errors.email ? "wholesale-email-error" : undefined}
                className="field-input"
              />
              {errors.email && (
                <p id="wholesale-email-error" className="field-error">
                  <AlertCircle className="mt-0.5 h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                  {errors.email}
                </p>
              )}
            </div>

            {/* Buyer type */}
            <div>
              <label htmlFor="wholesale-buyer-type" className="field-label">
                <span>
                  You are a <span className="text-gold-700">*</span>
                </span>
              </label>
              <select
                ref={(el) => {
                  fieldRefs.current.buyerType = el;
                }}
                id="wholesale-buyer-type"
                name="buyerType"
                value={values.buyerType}
                onChange={(e) => update("buyerType", e.target.value)}
                aria-required="true"
                aria-invalid={errors.buyerType ? "true" : undefined}
                aria-describedby={errors.buyerType ? "wholesale-buyer-type-error" : undefined}
                className="field-input"
              >
                <option value="">Select buyer type</option>
                {BUYER_TYPES.map((type) => (
                  <option key={type} value={type}>
                    {type}
                  </option>
                ))}
              </select>
              {errors.buyerType && (
                <p id="wholesale-buyer-type-error" className="field-error">
                  <AlertCircle className="mt-0.5 h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                  {errors.buyerType}
                </p>
              )}
            </div>

            {/* City */}
            <div>
              <label htmlFor="wholesale-city" className="field-label">
                <span>
                  City / town <span className="text-gold-700">*</span>
                </span>
              </label>
              <input
                ref={(el) => {
                  fieldRefs.current.city = el;
                }}
                id="wholesale-city"
                name="city"
                type="text"
                autoComplete="address-level2"
                maxLength={80}
                value={values.city}
                onChange={(e) => update("city", e.target.value)}
                placeholder="e.g. Hyderabad"
                aria-required="true"
                aria-invalid={errors.city ? "true" : undefined}
                aria-describedby={errors.city ? "wholesale-city-error" : undefined}
                className="field-input"
              />
              {errors.city && (
                <p id="wholesale-city-error" className="field-error">
                  <AlertCircle className="mt-0.5 h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                  {errors.city}
                </p>
              )}
            </div>

            {/* State */}
            <div className="sm:col-span-2 sm:max-w-[calc(50%-0.625rem)]">
              <label htmlFor="wholesale-state" className="field-label">
                <span>State</span>
                <span className="optional">Optional</span>
              </label>
              <input
                ref={(el) => {
                  fieldRefs.current.state = el;
                }}
                id="wholesale-state"
                name="state"
                type="text"
                autoComplete="address-level1"
                maxLength={80}
                value={values.state}
                onChange={(e) => update("state", e.target.value)}
                placeholder="e.g. Telangana"
                className="field-input"
              />
            </div>

            {/* Products */}
            <div className="sm:col-span-2">
              <label htmlFor="wholesale-products" className="field-label">
                <span>
                  Products, catalogue codes or categories <span className="text-gold-700">*</span>
                </span>
                <span
                  className={
                    values.products.length > FIELD_LIMITS.products.max
                      ? "optional tabular-nums text-danger"
                      : "optional tabular-nums"
                  }
                >
                  {values.products.length}/{FIELD_LIMITS.products.max}
                </span>
              </label>
              <textarea
                ref={(el) => {
                  fieldRefs.current.products = el;
                }}
                id="wholesale-products"
                name="products"
                rows={4}
                value={values.products}
                onChange={(e) => update("products", e.target.value)}
                placeholder={"e.g.\n2 × Vacuum Cupping Set of 6 – Loose (CL6)\n10 × Acupressure Slipper – Unisex (179)\n5 × LRK TENS 8 Channel Electro Stimulator (409)"}
                aria-required="true"
                aria-invalid={errors.products ? "true" : undefined}
                aria-describedby={errors.products ? "wholesale-products-error" : "wholesale-products-hint"}
                className="field-input"
              />
              {errors.products ? (
                <p id="wholesale-products-error" className="field-error">
                  <AlertCircle className="mt-0.5 h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                  {errors.products}
                </p>
              ) : (
                <p id="wholesale-products-hint" className="field-hint">
                  One product per line with an approximate quantity works best. Catalogue codes are
                  printed on each product page.
                </p>
              )}
            </div>

            {/* Notes */}
            <div className="sm:col-span-2">
              <label htmlFor="wholesale-message" className="field-label">
                <span>Anything else we should know?</span>
                <span className="optional">Optional</span>
              </label>
              <textarea
                ref={(el) => {
                  fieldRefs.current.message = el;
                }}
                id="wholesale-message"
                name="message"
                rows={3}
                value={values.message}
                onChange={(e) => update("message", e.target.value)}
                placeholder="Preferred delivery timeline, whether you are restocking or starting a new range, questions about models — anything that helps us guide you."
                aria-invalid={errors.message ? "true" : undefined}
                aria-describedby={errors.message ? "wholesale-message-error" : undefined}
                className="field-input"
              />
              {errors.message && (
                <p id="wholesale-message-error" className="field-error">
                  <AlertCircle className="mt-0.5 h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                  {errors.message}
                </p>
              )}
            </div>
          </div>

          <div className="mt-6 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <p id="wholesale-form-note" className="max-w-md text-[0.8rem] leading-relaxed text-ink-500">
              {ENQUIRY_ENDPOINT
                ? "Your enquiry is sent to our team so we can review your list and respond with a quotation."
                : "This form does not send anything on its own. On the next step you can open WhatsApp with your enquiry ready to review and send yourself."}
            </p>
            <button type="submit" disabled={status === "sending"} className="btn btn-primary btn-lg shrink-0">
              {status === "sending" ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                  Sending…
                </>
              ) : (
                <>
                  {ENQUIRY_ENDPOINT ? "Send wholesale enquiry" : "Prepare wholesale enquiry"}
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
