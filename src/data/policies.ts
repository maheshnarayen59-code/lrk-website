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
    summary: "The terms that govern use of this website, products and services from LRK.",
    approved: true,
    lastUpdated: "24 December 2026",
    statusNote: "Approved by the owner of LRK Acupressure Healthcare Systems.",
    sections: [
      {
        heading: "Welcome",
        paragraphs: [
          "Welcome to LRK Acupressure Healthcare Systems. These Terms & Conditions govern your access to and use of our website, products, and services.",
          "By visiting our website, purchasing products, or using our services, you agree to comply with the following terms.",
        ],
      },
      {
        heading: "1. About Our Business",
        paragraphs: [
          "LRK Acupressure Healthcare Systems is a wholesaler, distributor, and retailer of acupressure, acupuncture, physiotherapy, rehabilitation, and wellness products.",
          "We offer products for individual customers, healthcare professionals, therapists, clinics, and bulk purchasers.",
        ],
      },
      {
        heading: "2. Products and Descriptions",
        bullets: [
          "We make reasonable efforts to display accurate product descriptions, images, specifications, and details.",
          "Actual product colours, designs, packaging, and appearance may vary slightly.",
          "Product availability may change without prior notice.",
          "Customers are encouraged to check product specifications before placing an order.",
          "Product images are provided for reference and identification purposes.",
        ],
      },
      {
        heading: "3. Pricing and Payments",
        bullets: [
          "Product prices are displayed on the website wherever available.",
          "Prices may change depending on product availability and business requirements.",
          "Applicable taxes and additional charges, where relevant, will be communicated.",
          "Customers must pay the confirmed order amount using the payment methods made available by LRK.",
          "Cash on Delivery (COD) is currently not available.",
          "Online payment options may be introduced or updated in the future.",
        ],
      },
      {
        heading: "4. Orders and Order Confirmation",
        bullets: [
          "Customers must provide accurate contact and delivery information while placing orders.",
          "Orders are subject to product availability and confirmation.",
          "LRK reserves the right to contact customers to verify order details.",
          "If a product becomes unavailable after an order is placed, the customer will be informed.",
          "Any applicable cancellation or refund will be handled according to our Refund & Cancellation Policy.",
        ],
      },
      {
        heading: "5. Shipping and Delivery Policy",
        bullets: [
          "Online ordering and delivery are currently available within Hyderabad city.",
          "Delivery charges depend on the customer's delivery location and distance.",
          "Estimated delivery timelines may vary depending on product availability and location.",
          "Customers must provide a correct and complete delivery address and contact number.",
          "Delivery delays caused by circumstances beyond our reasonable control may occur.",
        ],
        closing: ["Orders outside Hyderabad are not currently covered by our online delivery service."],
      },
      {
        heading: "6. Wholesale and Bulk Orders",
        paragraphs: ["LRK Acupressure Healthcare Systems accepts retail and wholesale enquiries."],
        bullets: [
          "Wholesale pricing may differ from individual retail pricing.",
          "Minimum order quantities, where applicable, will be communicated separately.",
          "Bulk orders are subject to product availability and confirmation.",
          "Special pricing and delivery arrangements must be agreed upon before order confirmation.",
        ],
      },
      {
        heading: "7. Returns, Replacements and Refunds",
        bullets: [
          "Customers should inspect products upon delivery.",
          "Any damaged, defective, incorrect, or missing product should be reported promptly.",
          "Return, replacement, and refund requests will be reviewed according to our Refund & Cancellation Policy.",
          "Products may be subject to specific return conditions depending on their category and condition.",
          "Refund eligibility and processing timelines will be communicated to the customer.",
        ],
        closing: ["Please refer to our separate Refund & Cancellation Policy for complete details."],
      },
      {
        heading: "8. Product Usage and Health Disclaimer",
        paragraphs: [
          "Our products are intended for wellness, acupressure, acupuncture, physiotherapy, rehabilitation, and related applications, depending on the product.",
        ],
        bullets: [
          "Customers should follow the manufacturer's instructions and product safety guidelines.",
          "Certain products should only be used by trained or qualified professionals.",
          "Our products are not a substitute for professional medical diagnosis or treatment.",
          "Customers with existing medical conditions should seek advice from a qualified healthcare professional before using relevant therapy products.",
          "LRK does not guarantee specific medical outcomes from the use of any product.",
        ],
      },
      {
        heading: "9. Website Usage",
        paragraphs: ["Customers agree not to:"],
        bullets: [
          "Use the website for fraudulent or unlawful activities.",
          "Submit false or misleading information.",
          "Attempt unauthorized access to website systems.",
          "Copy or misuse website content, images, logos, or materials without permission.",
          "Disrupt website operations or interfere with other users.",
        ],
      },
      {
        heading: "10. Intellectual Property",
        paragraphs: [
          "All website content, including text, graphics, images, logos, product descriptions, and branding, belongs to LRK Acupressure Healthcare Systems or its respective owners and licensors.",
          "Unauthorized copying, reproduction, distribution, or commercial use is prohibited without prior permission.",
        ],
      },
      {
        heading: "11. Third-Party Services and Links",
        paragraphs: [
          "Our website may contain links to third-party websites, payment providers, or external services.",
          "LRK is not responsible for the content, availability, security, or privacy practices of external websites and services.",
          "Customers should review the relevant third-party terms and policies before using those services.",
        ],
      },
      {
        heading: "12. Limitation of Liability",
        paragraphs: [
          "LRK Acupressure Healthcare Systems will make reasonable efforts to provide accurate product information and reliable customer service.",
          "However, to the extent permitted by applicable law, LRK will not be responsible for indirect or consequential losses arising from improper product usage, misuse, unauthorized modifications, or circumstances beyond our reasonable control.",
          "Nothing in these Terms excludes liability that cannot legally be excluded under applicable law.",
        ],
      },
      {
        heading: "13. Privacy and Customer Information",
        paragraphs: [
          "Customer information is collected and processed in accordance with our Privacy Policy.",
          "We use customer information for order processing, delivery coordination, customer communication, and other legitimate business purposes.",
          "Please read our Privacy Policy for more information.",
        ],
      },
      {
        heading: "14. Changes to Terms & Conditions",
        paragraphs: [
          "LRK Acupressure Healthcare Systems reserves the right to update or modify these Terms & Conditions when necessary.",
          "Updated terms will be published on this website with a revised Last Updated date.",
          "Customers are encouraged to review this page periodically.",
        ],
      },
      {
        heading: "15. Governing Law and Jurisdiction",
        paragraphs: [
          "These Terms & Conditions shall be governed by the applicable laws of India.",
          "Subject to applicable law, courts having jurisdiction in Hyderabad, Telangana, India, shall have jurisdiction over disputes arising from these Terms & Conditions.",
        ],
      },
      {
        heading: "16. Contact Information",
        paragraphs: [
          "For questions, order-related enquiries, or assistance regarding these Terms & Conditions, please contact us.",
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
          "Thank you for choosing LRK Acupressure Healthcare Systems. We appreciate your trust and support.",
        ],
      },
    ],
  },
  {
    slug: "shipping-policy",
    title: "Shipping & Delivery Policy",
    shortTitle: "Shipping & Delivery",
    summary: "Where LRK delivers and how orders, delivery charges and timelines are confirmed.",
    approved: true,
    lastUpdated: "24 December 2026",
    statusNote: "Approved by the owner of LRK Acupressure Healthcare Systems.",
    sections: [
      {
        heading: "1. Delivery Locations",
        paragraphs: [
          "LRK Acupressure Healthcare Systems currently accepts online orders for delivery within Hyderabad city limits only.",
          "Delivery outside Hyderabad is not currently available through our online ordering service.",
        ],
      },
      {
        heading: "2. Order Processing",
        paragraphs: [
          "Orders are processed after successful order placement and confirmation by our team.",
          "Our team may contact customers to verify order details, delivery address, product availability, and other necessary information before confirming an order.",
          "Order processing time may vary depending on product availability and order volume.",
        ],
      },
      {
        heading: "3. Delivery Charges",
        paragraphs: [
          "Delivery charges are calculated based on the customer's delivery location and distance from our store.",
          "The applicable delivery charges will be communicated to the customer before the order is dispatched.",
        ],
      },
      {
        heading: "4. Estimated Delivery Time",
        paragraphs: [
          "Delivery timelines may vary depending on the delivery location, product availability, order processing time, and local delivery conditions.",
          "Our team will communicate the expected delivery timeline when confirming the order.",
        ],
      },
      {
        heading: "5. Product Availability",
        paragraphs: [
          "All orders are subject to product availability.",
          "If a product is unavailable after an order is placed, our team will inform the customer and discuss the available options.",
        ],
      },
      {
        heading: "6. Delivery Address",
        paragraphs: [
          "Customers are responsible for providing a complete and accurate delivery address and contact number.",
          "Any delay or failed delivery caused by incorrect or incomplete address details or an unreachable contact number may require additional coordination and delivery arrangements.",
        ],
      },
      {
        heading: "7. Receiving Your Order",
        paragraphs: [
          "Customers are requested to check the package and product condition upon delivery.",
          "If the package appears damaged or the delivered product is incorrect, please contact our team as soon as possible and provide relevant photographs and order details.",
        ],
      },
      {
        heading: "8. Delivery Delays",
        paragraphs: [
          "Delivery may occasionally be delayed due to traffic, weather conditions, local restrictions, operational issues, or other circumstances beyond our control.",
          "We will make reasonable efforts to inform customers about significant delivery delays.",
        ],
      },
      {
        heading: "9. Cash on Delivery",
        paragraphs: [
          "Cash on Delivery (COD) is currently not available.",
          "Customers should confirm the available payment method with our team before completing an order.",
        ],
      },
      {
        heading: "10. Bulk and Wholesale Orders",
        paragraphs: [
          "We accept retail and bulk/wholesale enquiries.",
          "Delivery arrangements, applicable charges, product availability, and timelines for bulk orders will be discussed and confirmed separately with the customer.",
        ],
      },
      {
        heading: "11. Contact Us",
        paragraphs: ["For shipping and delivery-related questions, order updates, or assistance, please contact LRK Acupressure Healthcare Systems."],
        bullets: [
          "Phone / WhatsApp: +91 90325 19502",
          "Email: acupressurelrk@gmail.com",
          "Website: https://www.acupressurelrkhealthcare.in",
          "Store PIN Code: 500001",
        ],
        closing: ["We appreciate your trust in LRK Acupressure Healthcare Systems."],
      },
    ],
  },
  {
    slug: "returns-refunds",
    title: "Returns & Refunds Policy",
    shortTitle: "Returns & Refunds",
    summary: "How returns, replacements, cancellations and refunds are handled for LRK orders.",
    approved: true,
    lastUpdated: "24 December 2026",
    statusNote: "Approved by the owner of LRK Acupressure Healthcare Systems.",
    sections: [
      {
        heading: "1. Our Policy",
        paragraphs: [
          "At LRK Acupressure Healthcare Systems, we aim to provide customers with quality acupressure, acupuncture, physiotherapy, wellness, and healthcare support products.",
          "If you receive a damaged, defective, incorrect, or incomplete product, please contact our team so we can review your concern and assist you.",
        ],
      },
      {
        heading: "2. Eligible Return Requests",
        paragraphs: ["A return or replacement request may be considered in the following situations:"],
        bullets: [
          "The product received is damaged.",
          "The wrong product was delivered.",
          "The product has a manufacturing defect.",
          "The delivered order is incomplete or missing an item.",
        ],
        closing: ["All requests are subject to verification and review."],
      },
      {
        heading: "3. Reporting a Product Issue",
        paragraphs: [
          "If you receive a damaged, defective, or incorrect product, please contact us as soon as possible after delivery.",
          "To help us review your request, please provide:",
        ],
        bullets: [
          "Your order details or purchase proof.",
          "Clear photographs or videos showing the issue.",
          "A brief description of the problem.",
          "Your contact details.",
        ],
        closing: ["Our team will review the information and guide you through the next steps."],
      },
      {
        heading: "4. Products That May Not Be Eligible for Return",
        paragraphs: [
          "For hygiene, safety, and product-condition reasons, certain products may not be eligible for return once opened, used, or unsealed, unless they are damaged, defective, incorrect, or otherwise eligible under applicable law.",
          "Examples may include:",
        ],
        bullets: [
          "Acupuncture needles and other sterile products.",
          "Personal-use products.",
          "Used or opened hygiene-related products.",
          "Products damaged due to misuse or improper handling.",
        ],
        closing: [
          "This policy does not limit any rights customers may have under applicable consumer protection laws.",
        ],
      },
      {
        heading: "5. Return Approval",
        paragraphs: [
          "Please contact our team before sending any product back.",
          "Returns or replacements must be reviewed and approved by our team. We will communicate the return instructions and applicable process after reviewing the request.",
          "Do not send products to our store without receiving return instructions.",
        ],
      },
      {
        heading: "6. Refunds",
        paragraphs: [
          "If a refund is approved, our team will communicate the refund process and expected timeline.",
          "The refund method and processing time may depend on the original payment method and the payment provider's procedures.",
          "Any applicable refund will be handled in accordance with the agreed resolution and applicable law.",
        ],
      },
      {
        heading: "7. Replacement or Exchange",
        paragraphs: [
          "Depending on product availability and the nature of the issue, we may offer a replacement or exchange instead of a refund, where appropriate and permitted by applicable law.",
        ],
      },
      {
        heading: "8. Order Cancellation",
        paragraphs: [
          "If you wish to cancel an order, please contact our team as soon as possible.",
          "Cancellation requests will be reviewed based on the order's processing and dispatch status. Once an order has been dispatched, cancellation may not be possible.",
          "Any eligible cancellation or refund will be handled in accordance with applicable law.",
        ],
      },
      {
        heading: "9. Return Shipping Charges",
        paragraphs: [
          "If a return is accepted, our team will explain the applicable return shipping arrangements and any charges before the product is sent back.",
          "Where a product is damaged, defective, or incorrectly supplied, responsibility for return-related costs will be handled in accordance with applicable law.",
        ],
      },
      {
        heading: "10. Contact Us",
        paragraphs: [
          "For returns, refunds, replacements, or order-related assistance, please contact LRK Acupressure Healthcare Systems.",
        ],
        bullets: [
          "Phone / WhatsApp: +91 90325 19502",
          "Email: acupressurelrk@gmail.com",
          "Website: https://www.acupressurelrkhealthcare.in",
          "Store PIN Code: 500001",
        ],
        closing: [
          "We appreciate your trust in LRK Acupressure Healthcare Systems and will do our best to assist you with your concerns.",
        ],
      },
    ],
  },
  {
    slug: "disclaimer",
    title: "Disclaimer",
    shortTitle: "Disclaimer",
    summary: "Important information about website content, product use and health information.",
    approved: true,
    lastUpdated: "24 December 2026",
    statusNote: "Approved by the owner of LRK Acupressure Healthcare Systems.",
    sections: [
      {
        heading: "1. General Information",
        paragraphs: [
          "The information provided on the LRK Acupressure Healthcare Systems website is intended for general informational and educational purposes.",
          "We offer a range of acupressure, acupuncture, physiotherapy, rehabilitation, wellness, and related healthcare support products for retail and wholesale customers.",
          "Although we make reasonable efforts to keep the information on our website accurate and updated, we do not guarantee that all product descriptions, images, specifications, or other content are always complete, current, or error-free.",
        ],
      },
      {
        heading: "2. Not Medical Advice",
        paragraphs: [
          "The information available on this website is not intended to replace professional medical advice, diagnosis, or treatment.",
          "Our website content and product descriptions should not be considered medical recommendations.",
          "Customers should consult a qualified healthcare professional before using any product for a medical condition, injury, pain, or other health concern.",
        ],
      },
      {
        heading: "3. No Guarantee of Health Results",
        paragraphs: [
          "Acupressure, massage, physiotherapy, and wellness products may be used for different purposes depending on the product and individual needs.",
          "However, we do not guarantee that any product will cure, prevent, diagnose, or provide relief from a particular disease, medical condition, or health problem.",
          "Individual experiences and results may vary.",
        ],
      },
      {
        heading: "4. Product Usage and Safety",
        paragraphs: [
          "Customers are responsible for reading and following the product instructions, warnings, and safety guidelines before using any product.",
          "Certain products may require professional guidance, particularly acupuncture instruments, electrotherapy devices, rehabilitation equipment, and other specialised healthcare products.",
          "Do not use a product in a way that conflicts with its instructions or recommended safety precautions.",
          "If you experience discomfort or an unexpected reaction while using a product, discontinue use and seek appropriate professional guidance.",
        ],
      },
      {
        heading: "5. Product Images and Descriptions",
        paragraphs: [
          "We make reasonable efforts to display product images and descriptions accurately.",
          "However, actual product appearance, colour, packaging, design, or accessories may vary slightly depending on availability or product updates.",
          "Customers are encouraged to contact our team for clarification about product specifications, availability, and suitability before placing an order.",
        ],
      },
      {
        heading: "6. External Links",
        paragraphs: [
          "Our website may contain links to third-party websites or resources for additional information or convenience.",
          "LRK Acupressure Healthcare Systems does not control or take responsibility for the content, accuracy, privacy practices, or services provided by external websites.",
          "Visiting third-party websites is at the user's discretion.",
        ],
      },
      {
        heading: "7. Limitation of Responsibility",
        paragraphs: [
          "To the extent permitted by applicable law, LRK Acupressure Healthcare Systems is not responsible for losses or damages arising from improper product usage, failure to follow product instructions, or reliance on general website information without obtaining appropriate professional advice.",
          "Nothing in this disclaimer excludes or limits any liability or customer rights that cannot legally be excluded under applicable Indian law.",
        ],
      },
      {
        heading: "8. Website Information and Updates",
        paragraphs: [
          "We may update product information, website content, prices, availability, and policies from time to time without prior notice.",
          "Customers are encouraged to review the latest information before placing an order.",
        ],
      },
      {
        heading: "9. Contact Us",
        paragraphs: [
          "If you have questions about this Disclaimer or need clarification about any product, please contact LRK Acupressure Healthcare Systems.",
        ],
        bullets: [
          "Phone / WhatsApp: +91 90325 19502",
          "Email: acupressurelrk@gmail.com",
          "Website: https://www.acupressurelrkhealthcare.in",
          "Store PIN Code: 500001",
        ],
        closing: ["Thank you for visiting LRK Acupressure Healthcare Systems."],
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
