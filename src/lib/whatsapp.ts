import { site } from "@/data/site";

export type WhatsAppPhoneKey = "primary" | "secondary";

export const DEFAULT_WHATSAPP_PHONE: WhatsAppPhoneKey = "primary";

/** Pre-filled opening messages required by the build brief. */
export const WHATSAPP_MESSAGES = {
  general: "Hello LRK, I would like to know more about your products.",
  wholesale:
    "Hello LRK, I have a bulk enquiry. Please guide me about product availability and pricing.",
  hyderabadOnlineOrder:
    "Hello LRK, I am in Hyderabad and would like to enquire about placing an online order.",
} as const;

export function getWhatsAppNumber(key: WhatsAppPhoneKey = DEFAULT_WHATSAPP_PHONE): string {
  const phone = site.phones.find((p) => (key === "primary" ? p.primary : !p.primary));
  return (phone ?? site.phones[0]).whatsapp;
}

/** Build a wa.me link with a URL-encoded, pre-filled message. The visitor always presses Send. */
export function buildWhatsAppUrl(
  message: string,
  phone: WhatsAppPhoneKey = DEFAULT_WHATSAPP_PHONE,
): string {
  return `https://wa.me/${getWhatsAppNumber(phone)}?text=${encodeURIComponent(message)}`;
}

export function productEnquiryMessage(name: string, code?: string): string {
  const reference = code ? `${name} (Code: ${code})` : name;
  return `Hello LRK, I am enquiring about ${reference}. Please share current price and availability.`;
}

export function generalWhatsAppLink(phone: WhatsAppPhoneKey = DEFAULT_WHATSAPP_PHONE): string {
  return buildWhatsAppUrl(WHATSAPP_MESSAGES.general, phone);
}

export function productWhatsAppLink(
  product: { name: string; code?: string },
  phone: WhatsAppPhoneKey = DEFAULT_WHATSAPP_PHONE,
): string {
  return buildWhatsAppUrl(productEnquiryMessage(product.name, product.code), phone);
}

export function wholesaleWhatsAppLink(phone: WhatsAppPhoneKey = DEFAULT_WHATSAPP_PHONE): string {
  return buildWhatsAppUrl(WHATSAPP_MESSAGES.wholesale, phone);
}

export function hyderabadOnlineWhatsAppLink(
  phone: WhatsAppPhoneKey = DEFAULT_WHATSAPP_PHONE,
): string {
  return buildWhatsAppUrl(WHATSAPP_MESSAGES.hyderabadOnlineOrder, phone);
}

export function categoryEnquiryMessage(categoryName: string): string {
  return `Hello LRK, I would like to know more about your ${categoryName} range. Please share available models, prices and current availability.`;
}

export function categoryWhatsAppLink(categoryName: string): string {
  return buildWhatsAppUrl(categoryEnquiryMessage(categoryName));
}

export function telLink(phone: string): string {
  return `tel:${phone.replace(/[^\d+]/g, "")}`;
}

export function mailtoLink(subject: string, body?: string): string {
  const params = new URLSearchParams();
  params.set("subject", subject);
  if (body) params.set("body", body);
  return `mailto:${site.email}?${params.toString()}`;
}

/** Mask a phone number for display if ever needed (not currently used publicly). */
export function firstPhone(): (typeof site.phones)[number] {
  return site.phones.find((p) => p.primary) ?? site.phones[0];
}
