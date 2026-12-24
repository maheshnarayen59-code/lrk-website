"use client";

import { useRef, useState } from "react";
import { ArrowUpRight, CircleHelp, CircleX, MapPin, ShieldCheck } from "lucide-react";
import { WhatsAppIcon } from "@/components/icons";
import {
  checkDeliveryZone,
  normalisePincode,
  ONLINE_ORDER_CITY_ONLY_MESSAGE,
  SERVICE_AREA_PENDING_MESSAGE,
  type DeliveryZoneStatus,
} from "@/config/service-area";
import { buildWhatsAppUrl } from "@/lib/whatsapp";
import { cn } from "@/lib/utils";

type Result = {
  status: DeliveryZoneStatus;
  serviceable: boolean;
  message: string;
  pincode: string;
};

export function DeliveryZoneChecker() {
  const [pincode, setPincode] = useState("");
  const [result, setResult] = useState<Result | null>(null);
  const resultRef = useRef<HTMLDivElement>(null);

  function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const normalised = normalisePincode(pincode);
    const base = checkDeliveryZone({ pincode: normalised });

    // Online ordering is not enabled yet and the approved PIN list is empty.
    // Keep the message honest and explain what the visitor can do instead.
    let message = base.message;
    if (base.status === "online_ordering_disabled" || base.status === "service_area_not_configured") {
      message = SERVICE_AREA_PENDING_MESSAGE;
    } else if (base.status === "outside_hyderabad") {
      message = ONLINE_ORDER_CITY_ONLY_MESSAGE;
    } else if (base.status === "not_in_service_area") {
      message = `${ONLINE_ORDER_CITY_ONLY_MESSAGE} Share your PIN code with us on WhatsApp and our team will confirm whether delivery is possible for your address.`;
    }

    setResult({ status: base.status, serviceable: base.serviceable, message, pincode: normalised });
    window.setTimeout(() => resultRef.current?.focus(), 30);
  }

  function handleChange(value: string) {
    // Digits only, max 6 — avoids obvious formatting errors.
    setPincode(value.replace(/[^\d]/g, "").slice(0, 6));
    if (result) setResult(null);
  }

  const pinValid = /^[1-9][0-9]{5}$/.test(normalisePincode(pincode));
  const whatsappMessage = `Hello LRK, I am in Hyderabad and would like to enquire about placing an online order. My delivery PIN code is ${result?.pincode ?? normalisePincode(pincode)}.`;
  const whatsappUrl = buildWhatsAppUrl(whatsappMessage);

  const tone =
    result?.serviceable === true
      ? "border-success/30 bg-success-soft text-forest-900"
      : result?.status === "invalid_pincode"
        ? "border-danger/25 bg-danger-soft text-ink-800"
        : result
          ? "border-gold-400/60 bg-gold-100/60 text-ink-800"
          : "";

  return (
    <div className="card-surface p-6 sm:p-8">
      <div className="flex flex-wrap items-center gap-2">
        <span className="eyebrow eyebrow-plain text-[0.64rem]">Hyderabad delivery check</span>
        <span className="rounded-full border border-line bg-ivory-100 px-2.5 py-1 font-display text-[0.6rem] font-extrabold uppercase tracking-[0.14em] text-ink-500">
          PIN verification coming soon
        </span>
      </div>
      <h3 className="mt-2.5 font-display text-[1.4rem] font-bold leading-tight tracking-[-0.025em] text-forest-900">
        Do you deliver to my area?
      </h3>
      <p className="mt-2.5 text-[0.9rem] leading-relaxed text-ink-600">
        Online orders are currently available within Hyderabad city only. Enter your delivery PIN
        code and we will show you what is confirmed today — our team will confirm serviceability for
        your exact address on WhatsApp.
      </p>

      <form onSubmit={handleSubmit} noValidate className="mt-5">
        <label htmlFor="delivery-pincode" className="field-label">
          <span>
            Delivery PIN code <span className="text-gold-700">*</span>
          </span>
        </label>
        <div className="flex flex-col gap-2.5 sm:flex-row">
          <div className="relative flex-1">
            <MapPin
              className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-gold-600"
              aria-hidden="true"
            />
            <input
              id="delivery-pincode"
              name="pincode"
              type="text"
              inputMode="numeric"
              pattern="[0-9]*"
              maxLength={6}
              autoComplete="postal-code"
              placeholder="6-digit PIN code, e.g. 500001"
              value={pincode}
              onChange={(e) => handleChange(e.target.value)}
              aria-required="true"
              aria-invalid={result?.status === "invalid_pincode" ? "true" : undefined}
              aria-describedby={result ? "delivery-pincode-result" : "delivery-pincode-hint"}
              className="field-input pl-10 tracking-[0.06em]"
            />
          </div>
          <button type="submit" className="btn btn-primary shrink-0">
            Check availability
            <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>
        <p id="delivery-pincode-hint" className="field-hint">
          Cash on Delivery is not available. Online checkout is not live on this website yet.
        </p>
      </form>

      {result && (
        <div
          ref={resultRef}
          id="delivery-pincode-result"
          tabIndex={-1}
          role="status"
          aria-live="polite"
          className={cn(
            "mt-5 rounded-2xl border p-4 outline-none sm:p-5",
            tone || "border-line bg-ivory-100",
          )}
        >
          <div className="flex items-start gap-3">
            {result.serviceable ? (
              <ShieldCheck className="mt-0.5 h-5 w-5 shrink-0 text-emerald-700" aria-hidden="true" />
            ) : result.status === "invalid_pincode" ? (
              <CircleX className="mt-0.5 h-5 w-5 shrink-0 text-danger" aria-hidden="true" />
            ) : (
              <CircleHelp className="mt-0.5 h-5 w-5 shrink-0 text-gold-700" aria-hidden="true" />
            )}
            <div className="min-w-0">
              <p className="font-display text-[0.92rem] font-bold text-forest-900">
                {result.status === "invalid_pincode"
                  ? "That PIN code doesn’t look right"
                  : result.serviceable
                    ? `PIN ${result.pincode} is in the approved service area`
                    : `PIN ${result.pincode} — here’s what we can confirm`}
              </p>
              <p className="mt-1.5 text-[0.88rem] leading-relaxed text-ink-700">{result.message}</p>

              {result.status !== "invalid_pincode" && (
                <div className="mt-4 flex flex-wrap gap-2.5">
                  <a
                    href={whatsappUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="btn btn-whatsapp btn-sm"
                  >
                    <WhatsAppIcon className="h-4 w-4" />
                    {pinValid ? `Share PIN ${result.pincode} on WhatsApp` : "Ask on WhatsApp"}
                  </a>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
