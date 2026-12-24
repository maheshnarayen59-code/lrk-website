/**
 * Pure form validation + message-building helpers shared by the enquiry forms
 * and the unit tests. No React or DOM dependencies.
 */

export type FieldErrors<K extends string = string> = Partial<Record<K, string>>;

export const ENQUIRY_SUBJECTS = [
  { value: "general", label: "General product enquiry" },
  { value: "product", label: "Enquiry about a specific product" },
  { value: "online-order", label: "Online order within Hyderabad" },
  { value: "wholesale", label: "Wholesale / bulk enquiry" },
  { value: "store", label: "Store visit / location" },
  { value: "other", label: "Something else" },
] as const;

export type EnquirySubject = (typeof ENQUIRY_SUBJECTS)[number]["value"];

export const ENQUIRY_SUBJECT_LABELS: Record<EnquirySubject, string> = Object.fromEntries(
  ENQUIRY_SUBJECTS.map((s) => [s.value, s.label]),
) as Record<EnquirySubject, string>;

export type EnquiryValues = {
  name: string;
  phone: string;
  email: string;
  subject: string;
  product?: string;
  message: string;
  /** Anti-spam honeypot — must stay empty. */
  website?: string;
};

export type WholesaleValues = {
  name: string;
  businessName: string;
  buyerType: string;
  phone: string;
  email: string;
  city: string;
  state: string;
  products: string;
  message: string;
  website?: string;
};

export const BUYER_TYPES = [
  "Retailer / Reseller",
  "Clinic / Therapy centre",
  "Practitioner / Therapist",
  "Bulk / Institutional buyer",
  "Other",
] as const;

export const FIELD_LIMITS = {
  name: { min: 2, max: 80 },
  message: { min: 10, max: 1500 },
  email: { max: 120 },
  products: { min: 5, max: 2000 },
} as const;

export function normalisePhoneDigits(value: string): string {
  return value.replace(/\D/g, "");
}

/** Accepts a 10-digit Indian mobile (starting 6–9), optionally prefixed with +91 / 91 / 0. */
export function isValidIndianPhone(value: string): boolean {
  const digits = normalisePhoneDigits(value);
  if (digits.length < 10 || digits.length > 13) return false;
  let local = digits;
  if (local.length === 12 && local.startsWith("91")) local = local.slice(2);
  else if (local.length === 11 && local.startsWith("0")) local = local.slice(1);
  else if (local.length !== 10) return false;
  return /^[6-9]\d{9}$/.test(local);
}

/** Formats a valid Indian mobile as +91 XXXXX XXXXX for display inside messages. */
export function formatIndianPhone(value: string): string {
  const digits = normalisePhoneDigits(value);
  let local = digits;
  if (local.length === 12 && local.startsWith("91")) local = local.slice(2);
  else if (local.length === 11 && local.startsWith("0")) local = local.slice(1);
  if (/^[6-9]\d{9}$/.test(local)) {
    return `+91 ${local.slice(0, 5)} ${local.slice(5)}`;
  }
  return value.trim();
}

export function isValidEmail(value: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(value.trim());
}

// ---------------------------------------------------------------------------
// Enquiry form
// ---------------------------------------------------------------------------
export function validateEnquiry(values: EnquiryValues): FieldErrors<keyof EnquiryValues> {
  const errors: FieldErrors<keyof EnquiryValues> = {};
  const name = values.name.trim();
  const message = values.message.trim();
  const email = values.email.trim();

  if (name.length < FIELD_LIMITS.name.min) {
    errors.name = "Please enter your name.";
  } else if (name.length > FIELD_LIMITS.name.max) {
    errors.name = `Please keep your name under ${FIELD_LIMITS.name.max} characters.`;
  }

  if (!values.phone.trim()) {
    errors.phone = "Please enter a phone or WhatsApp number.";
  } else if (!isValidIndianPhone(values.phone)) {
    errors.phone = "Enter a valid 10-digit Indian mobile number, or include +91.";
  }

  if (email && (!isValidEmail(email) || email.length > FIELD_LIMITS.email.max)) {
    errors.email = "Enter a valid email address, or leave this field empty.";
  }

  if (!values.subject) {
    errors.subject = "Please choose a subject.";
  }

  if (message.length < FIELD_LIMITS.message.min) {
    errors.message = `Please add a little detail (at least ${FIELD_LIMITS.message.min} characters).`;
  } else if (message.length > FIELD_LIMITS.message.max) {
    errors.message = `Please keep your message under ${FIELD_LIMITS.message.max} characters.`;
  }

  return errors;
}

// ---------------------------------------------------------------------------
// Wholesale form
// ---------------------------------------------------------------------------
export function validateWholesale(values: WholesaleValues): FieldErrors<keyof WholesaleValues> {
  const errors: FieldErrors<keyof WholesaleValues> = {};
  const name = values.name.trim();
  const email = values.email.trim();
  const products = values.products.trim();
  const message = values.message.trim();

  if (name.length < FIELD_LIMITS.name.min) {
    errors.name = "Please enter your name.";
  } else if (name.length > FIELD_LIMITS.name.max) {
    errors.name = `Please keep your name under ${FIELD_LIMITS.name.max} characters.`;
  }

  if (!values.phone.trim()) {
    errors.phone = "Please enter a phone or WhatsApp number.";
  } else if (!isValidIndianPhone(values.phone)) {
    errors.phone = "Enter a valid 10-digit Indian mobile number, or include +91.";
  }

  if (email && (!isValidEmail(email) || email.length > FIELD_LIMITS.email.max)) {
    errors.email = "Enter a valid email address, or leave this field empty.";
  }

  if (!values.buyerType.trim()) {
    errors.buyerType = "Please select the option that best describes you.";
  }

  if (values.city.trim().length < 2) {
    errors.city = "Please enter your city or town.";
  }

  if (products.length < FIELD_LIMITS.products.min) {
    errors.products = "Please list the products or categories you are interested in.";
  } else if (products.length > FIELD_LIMITS.products.max) {
    errors.products = `Please keep this list under ${FIELD_LIMITS.products.max} characters.`;
  }

  if (message.length > FIELD_LIMITS.message.max) {
    errors.message = `Please keep your notes under ${FIELD_LIMITS.message.max} characters.`;
  }

  return errors;
}

// ---------------------------------------------------------------------------
// Shared helpers
// ---------------------------------------------------------------------------
export function hasErrors(errors: Record<string, string | undefined>): boolean {
  return Object.values(errors).some(Boolean);
}

/** Simple, transparent anti-spam guard: hidden honeypot field + minimum fill time. */
export const MIN_FILL_TIME_MS = 1800;

export function isLikelySpam(input: { honeypot?: string; elapsedMs: number }): boolean {
  if (input.honeypot && input.honeypot.trim().length > 0) return true;
  return input.elapsedMs < MIN_FILL_TIME_MS;
}

export function buildEnquiryMessage(values: EnquiryValues): string {
  const subjectLabel =
    ENQUIRY_SUBJECT_LABELS[values.subject as EnquirySubject] ?? "General enquiry";
  const lines = [
    "Hello LRK, I would like to send an enquiry.",
    "",
    `Name: ${values.name.trim()}`,
    `Phone / WhatsApp: ${formatIndianPhone(values.phone)}`,
  ];
  if (values.email.trim()) lines.push(`Email: ${values.email.trim()}`);
  lines.push(`Subject: ${subjectLabel}`);
  if (values.product?.trim()) lines.push(`Product: ${values.product.trim()}`);
  lines.push("", "Message:", values.message.trim());
  return lines.join("\n");
}

export function buildWholesaleMessage(values: WholesaleValues): string {
  const lines = [
    "Hello LRK, I have a wholesale / bulk enquiry.",
    "",
    `Name: ${values.name.trim()}`,
    `Phone / WhatsApp: ${formatIndianPhone(values.phone)}`,
  ];
  if (values.businessName.trim()) lines.push(`Business / Clinic: ${values.businessName.trim()}`);
  lines.push(`Buyer type: ${values.buyerType}`);
  if (values.email.trim()) lines.push(`Email: ${values.email.trim()}`);
  lines.push(`City: ${values.city.trim()}`);
  if (values.state.trim()) lines.push(`State: ${values.state.trim()}`);
  lines.push("", "Products / catalogue codes / quantities:", values.products.trim());
  if (values.message.trim()) lines.push("", "Notes:", values.message.trim());
  return lines.join("\n");
}

export const EMPTY_ENQUIRY: EnquiryValues = {
  name: "",
  phone: "",
  email: "",
  subject: "general",
  message: "",
  website: "",
};

export const EMPTY_WHOLESALE: WholesaleValues = {
  name: "",
  businessName: "",
  buyerType: "",
  phone: "",
  email: "",
  city: "",
  state: "",
  products: "",
  message: "",
  website: "",
};
