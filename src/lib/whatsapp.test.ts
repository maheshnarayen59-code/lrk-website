import { describe, expect, it } from "vitest";
import {
  DEFAULT_WHATSAPP_PHONE,
  WHATSAPP_MESSAGES,
  buildWhatsAppUrl,
  categoryEnquiryMessage,
  categoryWhatsAppLink,
  generalWhatsAppLink,
  hyderabadOnlineWhatsAppLink,
  mailtoLink,
  productEnquiryMessage,
  productWhatsAppLink,
  telLink,
  wholesaleWhatsAppLink,
} from "@/lib/whatsapp";

function messageFromUrl(url: string): string {
  const parsed = new URL(url);
  return parsed.searchParams.get("text") ?? "";
}

describe("WhatsApp links", () => {
  it("uses the primary number by default", () => {
    expect(DEFAULT_WHATSAPP_PHONE).toBe("primary");
    const url = buildWhatsAppUrl("Hello");
    expect(url.startsWith("https://wa.me/919032519502?text=")).toBe(true);
    expect(messageFromUrl(url)).toBe("Hello");
  });

  it("can target the secondary number", () => {
    const url = buildWhatsAppUrl("Hello", "secondary");
    expect(url.startsWith("https://wa.me/919396359701?text=")).toBe(true);
  });

  it("URL-encodes messages safely (new lines, ampersands, unicode)", () => {
    const message = "Hello LRK,\nPrice & availability?\n– ₹ / 2 × item";
    const url = buildWhatsAppUrl(message);
    expect(url).not.toContain("\n");
    expect(url).not.toContain(" ");
    expect(messageFromUrl(url)).toBe(message);
  });

  it("provides the required pre-filled opening messages", () => {
    expect(WHATSAPP_MESSAGES.general).toBe(
      "Hello LRK, I would like to know more about your products.",
    );
    expect(WHATSAPP_MESSAGES.wholesale).toBe(
      "Hello LRK, I have a bulk enquiry. Please guide me about product availability and pricing.",
    );
    expect(WHATSAPP_MESSAGES.hyderabadOnlineOrder).toBe(
      "Hello LRK, I am in Hyderabad and would like to enquire about placing an online order.",
    );

    expect(messageFromUrl(generalWhatsAppLink())).toBe(WHATSAPP_MESSAGES.general);
    expect(messageFromUrl(wholesaleWhatsAppLink())).toBe(WHATSAPP_MESSAGES.wholesale);
    expect(messageFromUrl(hyderabadOnlineWhatsAppLink())).toBe(
      WHATSAPP_MESSAGES.hyderabadOnlineOrder,
    );
  });

  it("builds product enquiries with name and catalogue code", () => {
    expect(productEnquiryMessage("Acupressure Mat", "111")).toBe(
      "Hello LRK, I am enquiring about Acupressure Mat (Code: 111). Please share current price and availability.",
    );
    expect(productEnquiryMessage("Plain Product")).toBe(
      "Hello LRK, I am enquiring about Plain Product. Please share current price and availability.",
    );

    const url = productWhatsAppLink({ name: "Acupressure Mat", code: "111" });
    expect(url.startsWith("https://wa.me/919032519502?text=")).toBe(true);
    expect(messageFromUrl(url)).toContain("Acupressure Mat (Code: 111)");
  });

  it("builds category enquiries mentioning the range", () => {
    const message = categoryEnquiryMessage("Cupping & Hijama");
    expect(message).toContain("Cupping & Hijama");
    expect(messageFromUrl(categoryWhatsAppLink("Cupping & Hijama"))).toBe(message);
  });
});

describe("phone and email links", () => {
  it("strips formatting characters from tel links", () => {
    expect(telLink("+91 90325 19502")).toBe("tel:+919032519502");
    expect(telLink("+91 93963 59701")).toBe("tel:+919396359701");
  });

  it("encodes mailto subject and body", () => {
    const href = mailtoLink("Enquiry & quote", "Line one\nLine two");
    expect(href.startsWith("mailto:acupressurelrk@gmail.com?")).toBe(true);
    const params = new URLSearchParams(href.split("?")[1]);
    expect(params.get("subject")).toBe("Enquiry & quote");
    expect(params.get("body")).toBe("Line one\nLine two");
  });
});
