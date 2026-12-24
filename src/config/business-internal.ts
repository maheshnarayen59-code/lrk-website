/**
 * Internal business configuration.
 *
 * These values are NOT imported by any public page or client component.
 * They are stored here (and mirrored in .env.example) so the owner can enable
 * GST invoicing, legal disclosures and payments only after verification.
 * Do not expose GSTIN or legal details publicly until confirmed.
 */

export const internalBusinessConfig = {
  gstin: process.env.LRK_GSTIN ?? "",
  gstAssociatedName: process.env.LRK_GST_ASSOCIATED_NAME ?? "",
  legalRegisteredName: process.env.LRK_LEGAL_NAME ?? null,
  legalStructure: process.env.LRK_LEGAL_STRUCTURE ?? null,
  gstPublicDisclosureApproved: false,
  paymentGatewayEnabled: process.env.LRK_PAYMENT_GATEWAY_ENABLED === "true",
  codAvailable: false,
  checkoutEnabled: false,
  returnsPolicyApproved: false,
} as const;
