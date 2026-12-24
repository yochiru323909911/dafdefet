import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import {
  geocodePickupLocation,
  geocodePickupLocationForStorage
} from "../../src/services/geocoding.service.js";

const address = {
  city: "Haifa",
  street: "Herzl",
  houseNumber: "10"
};

const validGoogleResult = (overrides = {}) => ({
  types: ["street_address"],
  addressComponents: [
    { longText: "10", types: ["street_number"] },
    { longText: "Herzl", types: ["route"] },
    { longText: "Haifa", types: ["locality"] },
    { longText: "Israel", shortText: "IL", types: ["country"] }
  ],
  granularity: "ROOFTOP",
  location: { latitude: 32.819, longitude: 34.998 },
  ...overrides
});

describe("pickup address geocoding", () => {
  beforeEach(() => {
    vi.stubEnv("GOOGLE_MAPS_API_KEY", "test-server-key");
  });

  afterEach(() => {
    vi.unstubAllGlobals();
    vi.unstubAllEnvs();
  });

  it("returns longitude and latitude for a precise full-address match", async () => {
    const fetchMock = vi.fn().mockResolvedValue({
      ok: true,
      json: async () => ({
        results: [validGoogleResult()]
      })
    });
    vi.stubGlobal("fetch", fetchMock);

    await expect(geocodePickupLocation(address)).resolves.toEqual({
      longitude: 34.998,
      latitude: 32.819
    });

    const requestUrl = new URL(fetchMock.mock.calls[0][0]);
    expect(fetchMock.mock.calls[0][1].headers["X-Goog-Api-Key"]).toBe(
      "test-server-key"
    );
    expect(fetchMock.mock.calls[0][1].headers["X-Goog-FieldMask"]).toContain(
      "results.addressComponents"
    );
    expect(requestUrl.searchParams.get("address.addressLines")).toBe(
      "10 Herzl"
    );
    expect(requestUrl.searchParams.get("address.locality")).toBe("Haifa");
    expect(requestUrl.searchParams.get("address.regionCode")).toBe("IL");
    expect(requestUrl.searchParams.get("regionCode")).toBe("IL");
    expect(fetchMock.mock.calls[0][1].signal).toBeDefined();
  });

  it("builds the GeoJSON pickup location for persistence", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn().mockResolvedValue({
        ok: true,
        json: async () => ({ results: [validGoogleResult()] })
      })
    );

    await expect(geocodePickupLocationForStorage({
      city: " Haifa ",
      street: " Herzl ",
      houseNumber: " 10 "
    })).resolves.toEqual({
      ...address,
      coordinates: {
        type: "Point",
        coordinates: [34.998, 32.819]
      }
    });
  });

  it("matches the submitted street within Google's full official street name", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn().mockResolvedValue({
        ok: true,
        json: async () => ({
          results: [
            validGoogleResult({
              addressComponents: [
                { longText: "69", types: ["street_number"] },
                { longText: "Shlomo Ibn Gabirol Street", types: ["route"] },
                { longText: "Tel Aviv-Yafo", types: ["locality"] },
                { longText: "Israel", shortText: "IL", types: ["country"] }
              ],
              location: {
                latitude: 32.081699199999996,
                longitude: 34.7810709
              }
            })
          ]
        })
      })
    );

    await expect(geocodePickupLocation({
      city: "Tel Aviv-Yafo",
      street: "Ibn Gabirol Street",
      houseNumber: "69"
    })).resolves.toEqual({
      longitude: 34.7810709,
      latitude: 32.081699199999996
    });
  });

  it("rejects addresses Google cannot find", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn().mockResolvedValue({
        ok: true,
        json: async () => ({ results: [] })
      })
    );

    await expect(geocodePickupLocation(address)).rejects.toMatchObject({
      message: "Pickup address could not be found.",
      statusCode: 422
    });
  });

  it("rejects city-level results that do not identify a full street address", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn().mockResolvedValue({
        ok: true,
        json: async () => ({
          results: [
            validGoogleResult({
              types: ["locality"],
              addressComponents: [
                { longText: "Haifa", types: ["locality"] },
                { longText: "Israel", shortText: "IL", types: ["country"] }
              ]
            })
          ]
        })
      })
    );

    await expect(geocodePickupLocation(address)).rejects.toMatchObject({
      statusCode: 422
    });
  });

  it("rejects a result for a different house number", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn().mockResolvedValue({
        ok: true,
        json: async () => ({
          results: [
            validGoogleResult({
              addressComponents: [
                { longText: "11", types: ["street_number"] },
                { longText: "Herzl", types: ["route"] },
                { longText: "Haifa", types: ["locality"] },
                { longText: "Israel", shortText: "IL", types: ["country"] }
              ]
            })
          ]
        })
      })
    );

    await expect(geocodePickupLocation(address)).rejects.toMatchObject({
      statusCode: 422
    });
  });

  it("rejects a result without rooftop-level accuracy", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn().mockResolvedValue({
        ok: true,
        json: async () => ({
          results: [
            validGoogleResult({
              granularity: "RANGE_INTERPOLATED"
            })
          ]
        })
      })
    );

    await expect(geocodePickupLocation(address)).rejects.toMatchObject({
      statusCode: 422
    });
  });

  it("rejects invalid coordinates from the provider", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn().mockResolvedValue({
        ok: true,
        json: async () => ({
          results: [
            validGoogleResult({
              location: { latitude: 95, longitude: 34.998 }
            })
          ]
        })
      })
    );

    await expect(geocodePickupLocation(address)).rejects.toMatchObject({
      statusCode: 503
    });
  });

  it("does not call the provider when the server key is missing", async () => {
    vi.unstubAllEnvs();
    const fetchMock = vi.fn();
    vi.stubGlobal("fetch", fetchMock);

    await expect(geocodePickupLocation(address)).rejects.toMatchObject({
      statusCode: 503
    });
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it("reports provider and network failures as service errors", async () => {
    const fetchMock = vi
      .fn()
      .mockResolvedValue({
        ok: true,
        json: async () => ({ error: { status: "PERMISSION_DENIED" } })
      })
      .mockRejectedValueOnce(new Error("network unavailable"));
    vi.stubGlobal("fetch", fetchMock);

    await expect(geocodePickupLocation(address)).rejects.toMatchObject({
      statusCode: 503
    });
    await expect(geocodePickupLocation(address)).rejects.toMatchObject({
      statusCode: 503
    });
  });
});
