export type PolicySection = {
  heading: string;
  paragraphs?: string[];
  bullets?: string[];
};

export type Policy = {
  slug: string;
  title: string;
  shortTitle: string;
  summary: string;
  /** All policies remain pending owner approval; pages are noindex until approved. */
  approved: boolean;
  statusNote: string;
  sections: PolicySection[];
};

export const POLICY_PENDING_MESSAGE =
  "Policy information will be updated before online checkout.";

export const PENDING_STATUS_NOTE =
  "This policy is being finalised by the owner of LRK Acupressure Healthcare Systems. The full, approved policy will be published on this page before online checkout is enabled.";

export const policies: Policy[] = [
  {
    slug: "privacy-policy",
    title: "Privacy Policy",
    shortTitle: "Privacy Policy",
    summary: "How LRK handles information you share through this website and enquiry channels.",
    approved: false,
    statusNote: PENDING_STATUS_NOTE,
    sections: [
      {
        heading: "What is true today",
        bullets: [
          "This website does not currently offer customer accounts, a shopping cart, online checkout or online payment collection.",
          "We do not run advertising trackers or sell personal information.",
          "Enquiry forms validate your input in your browser. When a form delivery service is not configured, the form prepares a WhatsApp message that you choose to send yourself — nothing reaches LRK until you press Send in WhatsApp.",
          "When an enquiry endpoint is configured, the details you submit are transmitted to LRK so our team can respond to your enquiry.",
          "If you contact us on WhatsApp, by phone, email or Instagram, the information you share is handled through those services and used to respond to your enquiry.",
        ],
      },
      {
        heading: "What will be added before online checkout",
        paragraphs: [
          "A complete privacy policy will be published here before checkout goes live. It will explain what personal information we collect, why we collect it, how long we keep it, who we share it with, and how you can request access, correction or deletion.",
          "To ask a privacy question or request removal of an enquiry you have sent us, contact LRK using the details on the Contact page or email acupressurelrk@gmail.com.",
        ],
      },
    ],
  },
  {
    slug: "terms-and-conditions",
    title: "Terms & Conditions",
    shortTitle: "Terms & Conditions",
    summary: "The terms that will apply to using this website and ordering from LRK.",
    approved: false,
    statusNote: PENDING_STATUS_NOTE,
    sections: [
      {
        heading: "What is true today",
        bullets: [
          "This website is a product catalogue and enquiry platform. Online checkout is not live and no payment is collected here.",
          "Each product listing shows an MRP alongside LRK’s giving price. Availability, quantity pricing and order acceptance are confirmed by our team before any order is finalised.",
          "Catalogue codes and product details refer to our catalogue range and are confirmed on enquiry. Product photographs are representative catalogue images.",
          "Cash on Delivery is not available.",
          "Online orders are currently accepted within Hyderabad city only.",
        ],
      },
      {
        heading: "What will be added before online checkout",
        paragraphs: [
          "Full terms of sale — including order acceptance, pricing and taxes, payment methods, delivery, cancellation, returns and liability — will be published here before online checkout is enabled.",
          "For a copy of the terms that currently apply to your purchase or enquiry, or for any clarification, contact LRK using the details on the Contact page.",
        ],
      },
    ],
  },
  {
    slug: "shipping-policy",
    title: "Shipping & Delivery Policy",
    shortTitle: "Shipping & Delivery",
    summary: "Where LRK currently accepts online orders and how delivery details are confirmed.",
    approved: false,
    statusNote: PENDING_STATUS_NOTE,
    sections: [
      {
        heading: "What is true today",
        bullets: [
          "Online orders are currently accepted within Hyderabad city only.",
          "Delivery charges and delivery timelines are confirmed by our team based on your location before an order is accepted.",
          "Cash on Delivery is not available.",
          "You can visit the store to shop in person during opening hours (9:00 AM – 9:30 PM). Please call +91 90325 19502 to confirm operating days before visiting.",
        ],
      },
      {
        heading: "What will be added before online checkout",
        paragraphs: [
          "A complete shipping policy — listing serviceable PIN codes, delivery charge bands, estimated delivery times and handling of delayed or failed deliveries — will be published here before online checkout is enabled.",
          "Share your delivery PIN code on WhatsApp to confirm serviceability for your address.",
        ],
      },
    ],
  },
  {
    slug: "returns-refunds",
    title: "Returns & Refunds Policy",
    shortTitle: "Returns & Refunds",
    summary: "How returns, exchanges and refunds will be handled for LRK orders.",
    approved: false,
    statusNote: PENDING_STATUS_NOTE,
    sections: [
      {
        heading: "What is true today",
        bullets: [
          "Online checkout, online payments and Cash on Delivery are not available yet, so no online order or payment is collected on this website.",
          "Returns, exchanges, refunds and the process for damaged or incorrect items are being finalised by the owner.",
        ],
      },
      {
        heading: "What will be added before online checkout",
        paragraphs: [
          "The approved returns and refunds policy — covering eligibility, time limits, product condition, refund method and timelines — will be published here before online checkout is enabled.",
          "Until then, please ask our team which process applies to your product before you buy. Contact us on WhatsApp or call +91 90325 19502.",
        ],
      },
    ],
  },
  {
    slug: "disclaimer",
    title: "Disclaimer",
    shortTitle: "Disclaimer",
    summary: "Important information about the content, products and links on this website.",
    approved: false,
    statusNote: PENDING_STATUS_NOTE,
    sections: [
      {
        heading: "General information only",
        paragraphs: [
          "The content on this website is provided for general product identification and enquiry purposes. It is not medical advice, diagnosis or treatment guidance, and it is not a substitute for consultation with a qualified healthcare professional.",
          "Product names, catalogue codes and descriptions are used to identify items in the LRK catalogue. Model details, pack contents and suitability should be confirmed with our team when enquiring.",
        ],
      },
      {
        heading: "Business role and pricing",
        paragraphs: [
          "LRK Acupressure Healthcare Systems is a wholesaler, distributor and retailer — not a manufacturer. Product listings show an MRP alongside LRK’s giving price; availability and any bulk pricing are confirmed by our team before any order is finalised.",
        ],
      },
      {
        heading: "External links",
        paragraphs: [
          "This website links to third-party services such as WhatsApp, Instagram and Google Maps for communication and directions. Those services are governed by their own terms and privacy practices.",
        ],
      },
      {
        heading: "What will be added before online checkout",
        paragraphs: [
          "This disclaimer will be reviewed and expanded alongside the other policies before online checkout is enabled.",
        ],
      },
    ],
  },
];

export const policyBySlug: Record<string, Policy> = Object.fromEntries(
  policies.map((p) => [p.slug, p]),
);

export function getPolicy(slug: string): Policy | undefined {
  return policyBySlug[slug];
}
