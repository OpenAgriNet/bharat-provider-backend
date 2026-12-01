import {
  resolveExternalServiceName,
  resolveRouteName,
  resolveServiceName,
} from "./service-name.resolver";

describe("AgriStack telemetry service naming", () => {
  it.each([
    "agristack-category-a",
    "agristack-category-b",
    "agristack-category-c",
  ])("maps %s to AgriStack", (itemId) => {
    const body = {
      context: { domain: "schemes:vistaar", action: "search" },
      message: {
        intent: {
          provider: { id: "agristack-agri" },
          item: { id: itemId },
        },
      },
    };
    expect(resolveServiceName(body)).toBe("agristack");
    expect(resolveRouteName(body)).toBe("agristack-agri");
  });

  it("maps AgriStack category A/B/C seek requests to distinct API keys", () => {
    expect(
      resolveExternalServiceName(
        "https://ufsi.agristack.gov.in/gateway/seek",
        { message: { seek_request: { service_id: "5cbfc880-ee43-45b4-993d-972f44fe5684" } } },
      ),
    ).toBe("agristack_category_a");
    expect(
      resolveExternalServiceName(
        "https://ufsi.agristack.gov.in/gateway/seek",
        { message: { seek_request: { service_id: "69ade724-4c1e-4d7e-b2df-176b1cc7ef1b" } } },
      ),
    ).toBe("agristack_category_b");
    expect(
      resolveExternalServiceName(
        "https://ufsi.agristack.gov.in/gateway/seek",
        { message: { seek_request: { service_id: "91cb6b4d-d986-416a-bcb2-4b1201602909" } } },
      ),
    ).toBe("agristack_category_c");
  });

  it("maps KHC URLs to the Service Check API key", () => {
    expect(resolveExternalServiceName("https://api.krishihakcentre.in/khc/auth/send-otp")).toBe("khc_send_otp");
    expect(resolveExternalServiceName("https://api.krishihakcentre.in/khc/auth/verify-otp")).toBe("khc_verify_otp");
    expect(resolveExternalServiceName("https://api.krishihakcentre.in/khc/v1/state/grievances/check-status")).toBe("khc_check_status_send_otp");
    expect(resolveExternalServiceName("https://api.krishihakcentre.in/khc/v1/state/grievances/verify-otp")).toBe("khc_check_status_verify_otp");
    expect(resolveExternalServiceName("https://api.krishihakcentre.in/khc/v1/state/grievances")).toBe("khc_register_grievance");
  });

  it("maps FFS URLs to the Service Check API key", () => {
    expect(resolveExternalServiceName("https://ffs.example/ufa-user-service/ufa-user/v1/api/authenticate/user/loginByFarmerId")).toBe("ffs_send_otp");
    expect(resolveExternalServiceName("https://ffs.example/ufa-user-service/ufa-user/v1/api/authenticate/user/validateLoginByFarmerId")).toBe("ffs_verify_otp");
    expect(resolveExternalServiceName("https://ffs.example/ufa-master-service/ufa-master/v1/api/common/getCurrentSeasonAndYear")).toBe("ffs_get_context");
    expect(resolveExternalServiceName("https://ffs.example/ufa-approval-service/ufa-approval-service/v1/api/applicant/land/crop/add")).toBe("ffs_get_entitlement");
    expect(resolveExternalServiceName("https://ffs.example/ufa-master-service/ufa-master/v1/api/retailer/getRetailersByProductAvailabilityV4")).toBe("ffs_find_shops");
    expect(resolveExternalServiceName("https://ffs.example/ufa-fertilizer-service/ufa-fertilizer/v1/api/bharatVistar/createMultipleBookingV2")).toBe("ffs_create_booking");
  });
});
