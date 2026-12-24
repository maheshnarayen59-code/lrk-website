import { describe, expect, it } from "vitest";
import {
  BUYER_TYPES,
  EMPTY_ENQUIRY,
  EMPTY_WHOLESALE,
  ENQUIRY_SUBJECTS,
  FIELD_LIMITS,
  MIN_FILL_TIME_MS,
  buildEnquiryMessage,
  buildWholesaleMessage,
  formatIndianPhone,
  hasErrors,
  isLikelySpam,
  isValidEmail,
  isValidIndianPhone,
  validateEnquiry,
  validateWholesale,
  type EnquiryValues,
  type WholesaleValues,
} from "@/lib/validation";

const validEnquiry: EnquiryValues = {
  name: "Priya Sharma",
  phone: "+91 90325 19502",
  email: "priya@example.com",
  subject: "product",
  product: "Acupressure Mat (Code: 111)",
  message: "Please share the price for two pieces delivered to 500001.",
  website: "",
};

const validWholesale: WholesaleValues = {
  name: "Ravi Kumar",
  businessName: "Sanjeevani Therapy Centre",
  buyerType: BUYER_TYPES[1],
  phone: "9396359701",
  email: "ravi@example.com",
  city: "Hyderabad",
  state: "Telangana",
  products: "2 x Vacuum Cupping Set (CL6)\n10 x Acupressure Slipper (179)",
  message: "Restocking next month.",
  website: "",
};

describe("phone validation", () => {
  it.each([
    "9032519502",
    "90325 19502",
    "+91 90325 19502",
    "+919032519502",
    "919032519502",
    "09032519502",
    "+91-93963-59701",
  ])("accepts %s", (phone) => {
    expect(isValidIndianPhone(phone)).toBe(true);
  });

  it.each([
    "",
    "12345",
    "5032519502", // starts with 5
    "903251950", // 9 digits
    "90325195021", // 11 digits without 0/91 prefix
    "+1 415 555 0100",
    "abcdefghij",
    "90325 1950a",
  ])("rejects %s", (phone) => {
    expect(isValidIndianPhone(phone)).toBe(false);
  });

  it("formats valid numbers as +91 XXXXX XXXXX", () => {
    expect(formatIndianPhone("9032519502")).toBe("+91 90325 19502");
    expect(formatIndianPhone("+91 93963 59701")).toBe("+91 93963 59701");
    expect(formatIndianPhone("09032519502")).toBe("+91 90325 19502");
  });
});

describe("email validation", () => {
  it("accepts normal addresses", () => {
    expect(isValidEmail("acupressurelrk@gmail.com")).toBe(true);
    expect(isValidEmail("  user.name+tag@example.co.in ")).toBe(true);
  });

  it("rejects malformed addresses", () => {
    expect(isValidEmail("")).toBe(false);
    expect(isValidEmail("not-an-email")).toBe(false);
    expect(isValidEmail("missing@tld")).toBe(false);
    expect(isValidEmail("two@@ats.com")).toBe(false);
  });
});

describe("validateEnquiry", () => {
  it("accepts a fully completed enquiry", () => {
    expect(validateEnquiry(validEnquiry)).toEqual({});
    expect(hasErrors(validateEnquiry(validEnquiry))).toBe(false);
  });

  it("allows email to be omitted", () => {
    expect(validateEnquiry({ ...validEnquiry, email: "" })).toEqual({});
    expect(validateEnquiry({ ...validEnquiry, email: "   " })).toEqual({});
  });

  it("flags empty fields", () => {
    const errors = validateEnquiry({ ...EMPTY_ENQUIRY });
    expect(errors.name).toBeTruthy();
    expect(errors.phone).toBeTruthy();
    expect(errors.message).toBeTruthy();
    expect(hasErrors(errors)).toBe(true);
  });

  it("flags an invalid phone, email or short message", () => {
    const errors = validateEnquiry({
      ...validEnquiry,
      phone: "12345",
      email: "bad-email",
      message: "short",
    });
    expect(errors.phone).toBeTruthy();
    expect(errors.email).toBeTruthy();
    expect(errors.message).toBeTruthy();
  });

  it("flags overly long input", () => {
    const errors = validateEnquiry({
      ...validEnquiry,
      name: "A".repeat(FIELD_LIMITS.name.max + 1),
      message: "B".repeat(FIELD_LIMITS.message.max + 1),
    });
    expect(errors.name).toBeTruthy();
    expect(errors.message).toBeTruthy();
  });

  it("requires a subject", () => {
    const errors = validateEnquiry({ ...validEnquiry, subject: "" });
    expect(errors.subject).toBeTruthy();
  });

  it("trims whitespace before checking minimum lengths", () => {
    const errors = validateEnquiry({ ...validEnquiry, name: "  A  ", message: "   too   " });
    expect(errors.name).toBeTruthy();
    expect(errors.message).toBeTruthy();
  });
});

describe("validateWholesale", () => {
  it("accepts a complete wholesale enquiry", () => {
    expect(validateWholesale(validWholesale)).toEqual({});
  });

  it("requires buyer type, city and product list", () => {
    const errors = validateWholesale({ ...EMPTY_WHOLESALE });
    expect(errors.name).toBeTruthy();
    expect(errors.phone).toBeTruthy();
    expect(errors.buyerType).toBeTruthy();
    expect(errors.city).toBeTruthy();
    expect(errors.products).toBeTruthy();
    expect(hasErrors(errors)).toBe(true);
  });

  it("treats optional business name, email, state and notes as optional", () => {
    const errors = validateWholesale({
      ...validWholesale,
      businessName: "",
      email: "",
      state: "",
      message: "",
    });
    expect(errors).toEqual({});
  });

  it("rejects invalid contact details and overlong notes", () => {
    const errors = validateWholesale({
      ...validWholesale,
      phone: "123",
      email: "nope",
      products: "x",
      city: "H",
      message: "N".repeat(FIELD_LIMITS.message.max + 1),
    });
    expect(errors.phone).toBeTruthy();
    expect(errors.email).toBeTruthy();
    expect(errors.products).toBeTruthy();
    expect(errors.city).toBeTruthy();
    expect(errors.message).toBeTruthy();
  });
});

describe("anti-spam guard", () => {
  it("treats a filled honeypot as spam", () => {
    expect(isLikelySpam({ honeypot: "http://spam.example", elapsedMs: 60_000 })).toBe(true);
  });

  it("treats submissions faster than the minimum fill time as spam", () => {
    expect(isLikelySpam({ honeypot: "", elapsedMs: 0 })).toBe(true);
    expect(isLikelySpam({ honeypot: "", elapsedMs: MIN_FILL_TIME_MS - 1 })).toBe(true);
    expect(isLikelySpam({ honeypot: "   ", elapsedMs: 500 })).toBe(true);
  });

  it("accepts a genuine submission", () => {
    expect(isLikelySpam({ honeypot: "", elapsedMs: MIN_FILL_TIME_MS })).toBe(false);
    expect(isLikelySpam({ honeypot: "   ", elapsedMs: 5000 })).toBe(false);
    expect(isLikelySpam({ elapsedMs: 5000 })).toBe(false);
  });
});

describe("message builders", () => {
  it("builds a readable enquiry message with every provided field", () => {
    const message = buildEnquiryMessage(validEnquiry);
    expect(message).toContain("Name: Priya Sharma");
    expect(message).toContain("Phone / WhatsApp: +91 90325 19502");
    expect(message).toContain("Email: priya@example.com");
    expect(message).toContain("Subject: Enquiry about a specific product");
    expect(message).toContain("Product: Acupressure Mat (Code: 111)");
    expect(message).toContain("Please share the price for two pieces delivered to 500001.");
  });

  it("omits the email line and optional product line when empty", () => {
    const message = buildEnquiryMessage({
      ...validEnquiry,
      email: "",
      subject: "general",
      product: undefined,
    });
    expect(message).not.toContain("Email:");
    expect(message).not.toContain("Product:");
    expect(message).toContain("Subject: General product enquiry");
  });

  it("uses a sensible fallback label for unknown subjects", () => {
    const message = buildEnquiryMessage({ ...validEnquiry, subject: "unknown-value" });
    expect(message).toContain("Subject: General enquiry");
  });

  it("builds a wholesale message with list and optional fields", () => {
    const message = buildWholesaleMessage(validWholesale);
    expect(message).toContain("Hello LRK, I have a wholesale / bulk enquiry.");
    expect(message).toContain("Name: Ravi Kumar");
    expect(message).toContain("Business / Clinic: Sanjeevani Therapy Centre");
    expect(message).toContain("Buyer type: Clinic / Therapy centre");
    expect(message).toContain("Phone / WhatsApp: +91 93963 59701");
    expect(message).toContain("Email: ravi@example.com");
    expect(message).toContain("City: Hyderabad");
    expect(message).toContain("State: Telangana");
    expect(message).toContain("Products / catalogue codes / quantities:");
    expect(message).toContain("2 x Vacuum Cupping Set (CL6)");
    expect(message).toContain("Notes:");
    expect(message).toContain("Restocking next month.");
  });

  it("keeps wholesale optional lines out when blank", () => {
    const message = buildWholesaleMessage({
      ...validWholesale,
      businessName: "",
      email: "",
      state: "",
      message: "",
    });
    expect(message).not.toContain("Business / Clinic:");
    expect(message).not.toContain("Email:");
    expect(message).not.toContain("State:");
    expect(message).not.toContain("Notes:");
  });

  it("exposes the expected subject and buyer-type options", () => {
    expect(ENQUIRY_SUBJECTS.map((s) => s.value)).toEqual([
      "general",
      "product",
      "online-order",
      "wholesale",
      "store",
      "other",
    ]);
    expect(BUYER_TYPES).toContain("Retailer / Reseller");
    expect(BUYER_TYPES).toContain("Clinic / Therapy centre");
  });
});
