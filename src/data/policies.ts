export type PolicySection = {
  heading: string;
  paragraphs?: string[];
  bullets?: string[];
  /** Text shown after the bullet list. */
  closing?: string[];
};

export type Policy = {
  slug: string;
  title: string;
  shortTitle: string;
  summary: string;
  /** Pending policies show a notice and are noindex until the owner approves them. */
  approved: boolean;
  /** Date shown on an approved policy. */
  lastUpdated?: string;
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
    approved: true,
    lastUpdated: "24 December 2026",
    statusNote: "Approved by the owner of LRK Acupressure Healthcare Systems.",
    sections: [
      {
        heading: "Welcome",
        paragraphs: [
          "Welcome to LRK Acupressure Healthcare Systems. Your privacy is important to us. This Privacy Policy explains how we collect, use, store, and protect your personal information when you visit our website or purchase products from us.",
          "By using our website, you agree to the practices described in this Privacy Policy.",
        ],
      },
      {
        heading: "1. Information We Collect",
        paragraphs: [
          "When you visit our website, contact us, or place an order, we may collect the following information:",
        ],
        bullets: [
          "Full Name",
          "Mobile Number",
          "Email Address",
          "Delivery Address",
          "City and PIN Code",
          "Order and purchase details",
          "Communication and customer support information",
        ],
        closing: [
          "We may also collect basic technical information, such as IP address, browser type, device information, and website usage data through cookies and similar technologies.",
        ],
      },
      {
        heading: "2. How We Use Your Information",
        paragraphs: ["We use your personal information for the following purposes:"],
        bullets: [
          "To process and manage customer orders.",
          "To arrange product deliveries within Hyderabad.",
          "To communicate order confirmations and updates.",
          "To respond to customer enquiries.",
          "To provide customer support.",
          "To improve our website and shopping experience.",
          "To share important service-related updates.",
          "To prevent fraudulent or unauthorized activities.",
        ],
      },
      {
        heading: "3. Product Orders and Delivery",
        paragraphs: [
          "LRK Acupressure Healthcare Systems provides online ordering and delivery services within Hyderabad city.",
          "Customer information, including name, phone number, and delivery address, may be used to coordinate and complete deliveries.",
          "Delivery charges may vary depending on the customer's location and delivery distance.",
        ],
      },
      {
        heading: "4. Payment Information",
        paragraphs: [
          "We take customer payment security seriously.",
          "We do not request or store sensitive banking information, debit card PINs, credit card PINs, or OTPs through our website.",
          "Where online payment services are introduced, payments will be processed through the applicable payment gateway under its security and privacy policies.",
        ],
      },
      {
        heading: "5. Cookies and Tracking Technologies",
        paragraphs: ["Our website may use cookies and similar technologies to:"],
        bullets: [
          "Improve website functionality.",
          "Understand visitor behaviour.",
          "Remember customer preferences.",
          "Improve website performance.",
          "Analyse website traffic.",
        ],
        closing: [
          "You can manage or disable cookies through your browser settings. Some website features may not function properly if cookies are disabled.",
        ],
      },
      {
        heading: "6. Sharing of Personal Information",
        paragraphs: [
          "We respect your privacy and do not sell or rent your personal information to third parties.",
          "We may share necessary information with trusted service providers when required for:",
        ],
        bullets: [
          "Product delivery.",
          "Website hosting and maintenance.",
          "Payment processing.",
          "Customer support.",
          "Legal and regulatory compliance.",
        ],
        closing: ["Such information will be shared only as necessary for the relevant purpose."],
      },
      {
        heading: "7. Data Security",
        paragraphs: [
          "We take reasonable technical and organisational measures to protect your personal information against unauthorized access, misuse, alteration, disclosure, or loss.",
          "However, no internet-based system can guarantee complete security.",
        ],
      },
      {
        heading: "8. Data Retention",
        paragraphs: [
          "We retain customer information only for as long as necessary to fulfil the purposes described in this policy, meet applicable legal requirements, resolve disputes, and maintain business records.",
        ],
      },
      {
        heading: "9. Your Privacy Rights",
        paragraphs: ["You may contact us to:"],
        bullets: [
          "Request access to your personal information.",
          "Request correction of inaccurate information.",
          "Request deletion of personal information, subject to applicable legal requirements.",
          "Withdraw consent where processing is based on consent.",
          "Raise questions or concerns about how your information is used.",
        ],
      },
      {
        heading: "10. Third-Party Websites",
        paragraphs: [
          "Our website may contain links to third-party websites or services.",
          "We are not responsible for the privacy practices or content of external websites. We recommend reviewing their privacy policies before sharing personal information.",
        ],
      },
      {
        heading: "11. Children's Privacy",
        paragraphs: [
          "Our website and services are not specifically directed towards children. We do not knowingly collect children's personal information without appropriate consent where required by applicable law.",
        ],
      },
      {
        heading: "12. Changes to This Privacy Policy",
        paragraphs: [
          "We may update this Privacy Policy from time to time to reflect changes in our business practices, website features, or applicable laws.",
          "Any updates will be published on this page with a revised Last Updated date.",
        ],
      },
      {
        heading: "13. Contact Us",
        paragraphs: [
          "If you have questions, concerns, or requests regarding this Privacy Policy, please contact us.",
          "LRK Acupressure Healthcare Systems",
        ],
        bullets: [
          "Location: Hyderabad, Telangana, India",
          "PIN Code: 500001",
          "Phone / WhatsApp: +91 90325 19502",
          "Email: acupressurelrk@gmail.com",
          "Website: https://www.acupressurelrkhealthcare.in",
        ],
        closing: [
          "We are committed to respecting your privacy and protecting your personal information.",
          "Thank you for trusting LRK Acupressure Healthcare Systems.",
        ],
      },
    ],
  },
  {
    slug: "terms-and-conditions",
    title: "Terms & Conditions",
    shortTitle: "Terms & Conditions",
    summary: "The terms that apply to using this website and ordering from LRK.",
    approved: true,
    lastUpdated: "24 December 2026",
    statusNote: "Approved by the owner of LRK Acupressure Healthcare Systems.",
    sections: [
      {
        heading: "1. About Us",
        paragraphs: [
          "LRK Acupressure Healthcare Systems, Hyderabad, is a wholesaler, distributor and retailer of acupressure, acupuncture, Sujok, magnetic therapy, orthopaedic support, physiotherapy, massage and wellness products. We are not a manufacturer.",
          "By using this website or ordering from us, you agree to these Terms & Conditions.",
        ],
      },
      {
        heading: "2. Catalogue and Enquiries",
        paragraphs: [
          "This website is a product catalogue and enquiry service. It has no online checkout and collects no payment. Orders are placed with our team on WhatsApp, by phone, by email or at our store.",
          "Photographs are for identification. Please confirm the model, size, pack contents and price with our team before ordering.",
        ],
      },
      {
        heading: "3. Prices",
        paragraphs: [
          "Product listings show the MRP and our giving price. Prices marked “sample” are not final. The price confirmed by our team applies to your order.",
          "We may decline an order if an item is unavailable or a price was shown in error.",
        ],
      },
      {
        heading: "4. Ordering and Acceptance",
        paragraphs: [
          "An order is accepted only when our team confirms it in writing, for example on WhatsApp, by message or by email.",
        ],
      },
      {
        heading: "5. Payment",
        paragraphs: [
          "Cash on Delivery is not available, and no payment is collected through this website. Payment methods are confirmed by our team before you pay. We never ask for your PIN or OTP.",
        ],
      },
      {
        heading: "6. Delivery",
        paragraphs: [
          "Online orders are accepted within Hyderabad city only. Delivery charges depend on your location and distance and are confirmed before you order. The usual delivery time is confirmed when your order is accepted.",
        ],
      },
      {
        heading: "7. Wholesale and Bulk Orders",
        paragraphs: [
          "Price, availability and delivery for wholesale and bulk orders are confirmed for each order. Any minimum order quantity or advance payment is confirmed in writing before the order is accepted.",
        ],
      },
      {
        heading: "8. Cancellation",
        paragraphs: [
          "You may cancel your order at no charge before it is dispatched by contacting us on WhatsApp or by phone with your order details. Once an order is dispatched, cancellation may not be possible.",
        ],
      },
      {
        heading: "9. Returns and Refunds",
        paragraphs: [
          "Please check your order when it arrives. Report any damaged, defective, missing or wrong item within 48 hours of delivery, with photographs, so our team can review it.",
          "For hygiene and safety reasons, opened or used products — including acupuncture needles, cupping sets and other personal-use items — cannot be returned or exchanged unless they arrived damaged, defective or incorrect.",
          "Other items may be returned in unopened, unused condition within 7 days of delivery. Approved refunds are made by the same method used for payment, or by UPI or bank transfer, within 7 working days of approval.",
        ],
      },
      {
        heading: "10. Health Information",
        paragraphs: [
          "The content on this website is for general product information only and is not medical advice. We do not promise any health result. Consult a qualified healthcare professional before using products, especially if you are pregnant or have a medical condition.",
        ],
      },
      {
        heading: "11. Liability and Your Rights",
        paragraphs: [
          "Nothing in these terms limits your rights under Indian consumer protection law.",
        ],
      },
      {
        heading: "12. Disputes and Changes",
        paragraphs: [
          "Please contact us first so we can try to resolve any concern. These terms are governed by Indian law, and disputes are subject to the jurisdiction of the competent courts in Hyderabad.",
          "We may update these terms from time to time. Any changes will be published on this page with a revised Last Updated date.",
        ],
      },
      {
        heading: "13. Contact",
        paragraphs: ["For any question about these terms, contact LRK Acupressure Healthcare Systems:"],
        bullets: [
          "Phone / WhatsApp: +91 90325 19502",
          "Email: acupressurelrk@gmail.com",
          "Store: Ramkoti, Hyderabad, Telangana, India",
          "Website: https://www.acupressurelrkhealthcare.in",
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
