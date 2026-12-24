/**
 * Single source of truth for LRK's public business information.
 * All values below are owner-confirmed. Items that are still pending owner
 * confirmation live in `src/config/` and are intentionally not rendered as
 * public claims.
 */

export const siteUrl = (
  process.env.NEXT_PUBLIC_SITE_URL ?? "https://www.acupressurelrkhealthcare.in"
).replace(/\/+$/, "");

export const site = {
  name: "LRK Acupressure Healthcare Systems",
  shortName: "LRK",
  domain: "acupressurelrkhealthcare.in",
  url: siteUrl,
  tagline: "Acupressure, therapy & wellness products in Hyderabad",
  description:
    "Explore acupressure, acupuncture, Sujok, magnetic therapy, physiotherapy, massage and wellness products at LRK Acupressure Healthcare Systems, Ramkoti, Hyderabad. Wholesale and retail enquiries welcome.",
  businessType: "Wholesaler, distributor and retailer",
  businessTypeList: ["Wholesaler", "Distributor", "Retailer"],
  positioning:
    "LRK Acupressure Healthcare Systems is a Hyderabad-based wholesaler, distributor and retailer of acupressure, acupuncture, Sujok, magnetic therapy, orthopaedic support, physiotherapy, massage and wellness products.",
  announcement:
    "Wholesale & retail available  |  Single-piece & bulk orders  |  Online orders within Hyderabad",
  phones: [
    {
      label: "+91 90325 19502",
      tel: "+919032519502",
      whatsapp: "919032519502",
      primary: true,
    },
    {
      label: "+91 93963 59701",
      tel: "+919396359701",
      whatsapp: "919396359701",
      primary: false,
    },
  ],
  email: "acupressurelrk@gmail.com",
  address: {
    line1: "S. No. 4-2-1061/1C",
    line2: "Ramkoti X Road, Opposite Majestic Cafe",
    locality: "Ramkoti / King Koti",
    city: "Hyderabad",
    region: "Telangana",
    postalCode: "500001",
    country: "India",
    countryCode: "IN",
    full: "S. No. 4-2-1061/1C, Ramkoti X Road, Opposite Majestic Cafe, Ramkoti / King Koti, Hyderabad, Telangana 500001, India",
  },
  hours: {
    display: "9:00 AM – 9:30 PM",
    daysConfirmed: false,
    note: "Please call to confirm operating days.",
  },
  instagram: {
    handle: "@lrk_acupressure_healthcare_sys",
    url: "https://www.instagram.com/lrk_acupressure_healthcare_sys/",
  },
  onlineOrdering: {
    city: "Hyderabad",
    cityOnly: true,
    note: "Online orders are currently available within Hyderabad city only. Please contact us to confirm product availability and delivery details.",
    shortNote: "Online orders within Hyderabad city only",
  },
  // Google Maps search URL built from the confirmed store address.
  // Replace with the owner's verified Google Business Profile link when supplied.
  directionsUrl:
    "https://www.google.com/maps/search/?api=1&query=" +
    encodeURIComponent(
      "LRK Acupressure HealthCare Systems, Ramkoti X Road, Opposite Majestic Cafe, Ramkoti, King Koti, Hyderabad, Telangana 500001",
    ),
  mapsSearchLabel: "Ramkoti X Road, King Koti, Hyderabad 500001",
} as const;

/** Public top-level navigation (exact labels from the brief). */
export const mainNav = [
  { label: "Home", href: "/" },
  { label: "Product Catalogue", href: "/catalogue/" },
  { label: "About LRK", href: "/about/" },
  { label: "Wholesale", href: "/wholesale/" },
  { label: "Contact", href: "/contact/" },
] as const;

export const policyLinks = [
  { label: "Privacy Policy", href: "/privacy-policy/" },
  { label: "Terms & Conditions", href: "/terms-and-conditions/" },
  { label: "Shipping & Delivery", href: "/shipping-policy/" },
  { label: "Returns & Refunds", href: "/returns-refunds/" },
  { label: "Disclaimer", href: "/disclaimer/" },
] as const;
