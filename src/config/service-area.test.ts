import { describe, expect, it } from "vitest";
import {
  ONLINE_ORDER_CITY_ONLY_MESSAGE,
  SERVICE_AREA_PENDING_MESSAGE,
  checkDeliveryZone,
  deliveryZoneConfig,
  normalisePincode,
  type DeliveryZoneConfig,
} from "@/config/service-area";

const baseConfig: DeliveryZoneConfig = {
  onlineOrderingEnabled: true,
  city: "Hyderabad",
  state: "Telangana",
  approvedPincodes: ["500001", "500003"],
  distanceBasedDeliveryChargeConfigured: false,
};

describe("delivery zone default configuration (fail closed)", () => {
  it("keeps online ordering disabled and has no approved PIN codes yet", () => {
    expect(deliveryZoneConfig.onlineOrderingEnabled).toBe(false);
    expect(deliveryZoneConfig.approvedPincodes).toEqual([]);
    expect(deliveryZoneConfig.distanceBasedDeliveryChargeConfigured).toBe(false);
  });

  it("never reports a valid PIN as serviceable with the default config", () => {
    const result = checkDeliveryZone({ pincode: "500001" });
    expect(result.serviceable).toBe(false);
    expect(result.status).toBe("online_ordering_disabled");
    expect(result.message).toBe(ONLINE_ORDER_CITY_ONLY_MESSAGE);
  });

  it("rejects malformed PIN codes before anything else", () => {
    for (const pincode of ["", "12345", "012345", "5000012", "50000a", "9999999"]) {
      const result = checkDeliveryZone({ pincode }, baseConfig);
      expect(result.serviceable).toBe(false);
      expect(result.status).toBe("invalid_pincode");
    }
  });
});

describe("delivery zone with online ordering enabled", () => {
  it("fails closed while the approved PIN list is empty", () => {
    const result = checkDeliveryZone(
      { pincode: "500001" },
      { ...baseConfig, approvedPincodes: [] },
    );
    expect(result.serviceable).toBe(false);
    expect(result.status).toBe("service_area_not_configured");
    expect(result.message).toBe(SERVICE_AREA_PENDING_MESSAGE);
  });

  it("accepts an approved PIN code in Hyderabad, Telangana", () => {
    const result = checkDeliveryZone({ pincode: "500001" }, baseConfig);
    expect(result.serviceable).toBe(true);
    expect(result.status).toBe("serviceable");
  });

  it("normalises whitespace in the PIN code before checking", () => {
    expect(normalisePincode(" 500 001 ")).toBe("500001");
    const result = checkDeliveryZone({ pincode: " 500 001 " }, baseConfig);
    expect(result.serviceable).toBe(true);
  });

  it("checks city and state case-insensitively when supplied", () => {
    const result = checkDeliveryZone(
      { pincode: "500003", city: "hyderabad", state: "TELANGANA" },
      baseConfig,
    );
    expect(result.serviceable).toBe(true);
  });

  it("rejects a valid Hyderabad PIN that is not on the approved list", () => {
    const result = checkDeliveryZone({ pincode: "500002" }, baseConfig);
    expect(result.serviceable).toBe(false);
    expect(result.status).toBe("not_in_service_area");
    expect(result.message).toBe(ONLINE_ORDER_CITY_ONLY_MESSAGE);
  });

  it("rejects an approved-looking PIN when the city or state is outside Hyderabad", () => {
    const otherCity = checkDeliveryZone({ pincode: "500001", city: "Mumbai" }, baseConfig);
    expect(otherCity.serviceable).toBe(false);
    expect(otherCity.status).toBe("outside_hyderabad");

    const otherState = checkDeliveryZone(
      { pincode: "500001", city: "Hyderabad", state: "Karnataka" },
      baseConfig,
    );
    expect(otherState.serviceable).toBe(false);
    expect(otherState.status).toBe("outside_hyderabad");
  });
});
