/**
 * Hyderabad-only online order service area.
 *
 * Phase 1 (current): no automated checkout. This module provides the
 * server-side-usable validation logic that Phase 2 checkout must call before
 * taking payment or creating an order.
 *
 * IMPORTANT: Do not assume every Hyderabad / Telangana PIN code is serviceable.
 * `approvedPincodes` must be populated from LRK's owner-approved list.
 * Cash on Delivery is NOT available and must never be offered.
 */

export type DeliveryZoneConfig = {
  /** Master switch — stays false until checkout is fully configured. */
  onlineOrderingEnabled: boolean;
  city: string;
  state: string;
  /** Owner-approved serviceable PIN codes. Empty until supplied by LRK. */
  approvedPincodes: readonly string[];
  /** Delivery charges are distance-based; rate bands are not yet configured. */
  distanceBasedDeliveryChargeConfigured: boolean;
};

export const deliveryZoneConfig: DeliveryZoneConfig = {
  onlineOrderingEnabled: false,
  city: "Hyderabad",
  state: "Telangana",
  approvedPincodes: [],
  distanceBasedDeliveryChargeConfigured: false,
};

export type DeliveryZoneStatus =
  | "serviceable"
  | "invalid_pincode"
  | "outside_hyderabad"
  | "not_in_service_area"
  | "service_area_not_configured"
  | "online_ordering_disabled";

export type DeliveryZoneResult = {
  serviceable: boolean;
  status: DeliveryZoneStatus;
  message: string;
};

export type DeliveryAddressInput = {
  pincode: string;
  city?: string;
  state?: string;
};

export const ONLINE_ORDER_CITY_ONLY_MESSAGE =
  "Online orders are currently available within Hyderabad city only. Please contact LRK to confirm product availability and delivery details.";

export const SERVICE_AREA_PENDING_MESSAGE =
  "Online orders are currently available within Hyderabad city only. Automated PIN-code verification is not live yet — share your delivery PIN code with LRK on WhatsApp to confirm serviceability.";

const PIN_REGEX = /^[1-9][0-9]{5}$/;

export function normalisePincode(value: string): string {
  return value.replace(/\s+/g, "").trim();
}

/**
 * Determine whether an online order may be accepted for an address.
 * Fails closed: any missing configuration returns `serviceable: false`.
 */
export function checkDeliveryZone(
  input: DeliveryAddressInput,
  config: DeliveryZoneConfig = deliveryZoneConfig,
): DeliveryZoneResult {
  const pincode = normalisePincode(input.pincode);

  if (!PIN_REGEX.test(pincode)) {
    return {
      serviceable: false,
      status: "invalid_pincode",
      message: "Please enter a valid 6-digit Indian PIN code.",
    };
  }

  if (!config.onlineOrderingEnabled) {
    return {
      serviceable: false,
      status: "online_ordering_disabled",
      message: ONLINE_ORDER_CITY_ONLY_MESSAGE,
    };
  }

  const city = (input.city ?? "").trim().toLowerCase();
  const state = (input.state ?? "").trim().toLowerCase();
  if (city && city !== config.city.toLowerCase()) {
    return {
      serviceable: false,
      status: "outside_hyderabad",
      message: ONLINE_ORDER_CITY_ONLY_MESSAGE,
    };
  }
  if (state && state !== config.state.toLowerCase()) {
    return {
      serviceable: false,
      status: "outside_hyderabad",
      message: ONLINE_ORDER_CITY_ONLY_MESSAGE,
    };
  }

  if (config.approvedPincodes.length === 0) {
    return {
      serviceable: false,
      status: "service_area_not_configured",
      message: SERVICE_AREA_PENDING_MESSAGE,
    };
  }

  if (!config.approvedPincodes.includes(pincode)) {
    return {
      serviceable: false,
      status: "not_in_service_area",
      message: ONLINE_ORDER_CITY_ONLY_MESSAGE,
    };
  }

  return {
    serviceable: true,
    status: "serviceable",
    message:
      "This PIN code is in the approved online order area. Delivery charges are confirmed by LRK based on distance.",
  };
}
