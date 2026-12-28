import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import {
  geocodePickupLocation,
  geocodePickupLocationForStorage,
  searchPickupAddressSuggestions
} from "../../src/services/geocoding.service.js";

const address = {
  city: "תל אביב-יפו",
  street: "אבן גבירול",
  houseNumber: "69"
};

const validGeoapifyResult = (overrides = {}) => ({
  country_code: "il",
  city: "תל־אביב–יפו",
  street: "אבן גבירול",
  housenumber: "69",
  result_type: "building",
  lat: 32.081811,
  lon: 34.780991,
  ...overrides,
  rank: {
    match_type: "full_match",
    confidence: 1,
    confidence_city_level: 1,
    confidence_street_level: 1,
    confidence_building_level: 1,
    ...overrides.rank
  }
});

describe("pickup address geocoding", () => {
  beforeEach(() => {
    vi.stubEnv("GEOAPIFY_API_KEY", "test-server-key");
  });

  afterEach(() => {
    vi.unstubAllGlobals();
    vi.unstubAllEnvs();
  });

  it("returns coordinates for an exact Hebrew building match", async () => {
    const fetchMock = vi.fn().mockResolvedValue({
      ok: true,
      json: async () => ({
        results: [validGeoapifyResult()]
      })
    });
    vi.stubGlobal("fetch", fetchMock);

    await expect(geocodePickupLocation(address)).resolves.toEqual({
      longitude: 34.780991,
      latitude: 32.081811
    });

    const requestUrl = new URL(fetchMock.mock.calls[0][0]);
    expect(requestUrl.origin).toBe("https://api.geoapify.com");
    expect(requestUrl.pathname).toBe("/v1/geocode/search");
    expect(requestUrl.searchParams.get("apiKey")).toBe("test-server-key");
    expect(requestUrl.searchParams.get("city")).toBe(address.city);
    expect(requestUrl.searchParams.get("street")).toBe(address.street);
    expect(requestUrl.searchParams.get("housenumber")).toBe(
      address.houseNumber
    );
    expect(requestUrl.searchParams.get("country")).toBe("Israel");
    expect(requestUrl.searchParams.get("filter")).toBe("countrycode:il");
    expect(requestUrl.searchParams.get("lang")).toBe("he");
    expect(requestUrl.searchParams.get("format")).toBe("json");
    expect(fetchMock.mock.calls[0][1].signal).toBeDefined();
  });

  it("accepts a complete exact match with a 0.75 building confidence score", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn().mockResolvedValue({
        ok: true,
        json: async () => ({
          results: [
            validGeoapifyResult({
              rank: {
                confidence: 0.75,
                confidence_building_level: 0.75
              }
            })
          ]
        })
      })
    );

    await expect(geocodePickupLocation(address)).resolves.toEqual({
      longitude: 34.780991,
      latitude: 32.081811
    });
  });

  it("builds the GeoJSON pickup location for persistence", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn().mockResolvedValue({
        ok: true,
        json: async () => ({ results: [validGeoapifyResult()] })
      })
    );

    await expect(geocodePickupLocationForStorage({
      city: ` ${address.city} `,
      street: ` ${address.street} `,
      houseNumber: ` ${address.houseNumber} `
    })).resolves.toEqual({
      type: "Point",
      coordinates: [34.780991, 32.081811]
    });
  });

  it("rejects addresses the provider cannot find", async () => {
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

  it("rejects street-level results without building accuracy", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn().mockResolvedValue({
        ok: true,
        json: async () => ({
          results: [
            validGeoapifyResult({
              result_type: "street",
              housenumber: undefined,
              rank: {
                confidence: 0.6,
                confidence_building_level: 0,
                match_type: "match_by_street"
              }
            })
          ]
        })
      })
    );

    await expect(geocodePickupLocation(address)).rejects.toMatchObject({
      statusCode: 422
    });
  });

  it("rejects a different house number", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn().mockResolvedValue({
        ok: true,
        json: async () => ({
          results: [
            validGeoapifyResult({
              housenumber: "70"
            })
          ]
        })
      })
    );

    await expect(geocodePickupLocation(address)).rejects.toMatchObject({
      statusCode: 422
    });
  });

  it("rejects interpolated numbers even when the result says full_match", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn().mockResolvedValue({
        ok: true,
        json: async () => ({
          results: [
            validGeoapifyResult({
              rank: {
                confidence: 0.5,
                confidence_building_level: 0
              }
            })
          ]
        })
      })
    );

    await expect(geocodePickupLocation(address)).rejects.toMatchObject({
      message: "Pickup address could not be verified at building-level accuracy.",
      statusCode: 422
    });
  });

  it("rejects a full address match below the minimum confidence", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn().mockResolvedValue({
        ok: true,
        json: async () => ({
          results: [
            validGeoapifyResult({
              rank: {
                confidence: 0.74,
                confidence_building_level: 0.74
              }
            })
          ]
        })
      })
    );

    await expect(geocodePickupLocation(address)).rejects.toMatchObject({
      statusCode: 422
    });
  });

  it("rejects a result for a different city", async () => {
    const warningSpy = vi.spyOn(console, "warn").mockImplementation(() => {});
    vi.stubGlobal(
      "fetch",
      vi.fn().mockResolvedValue({
        ok: true,
        json: async () => ({
          results: [
            validGeoapifyResult({
              city: "חיפה"
            })
          ]
        })
      })
    );

    await expect(geocodePickupLocation(address)).rejects.toMatchObject({
      statusCode: 422
    });

    expect(warningSpy).toHaveBeenCalledOnce();
    const [message, diagnostics] = warningSpy.mock.calls[0];
    expect(message).toBe("Geoapify could not verify pickup address");
    expect(diagnostics.candidates[0]).toMatchObject({
      cityMatches: false,
      streetMatches: true,
      houseNumberMatches: true
    });
    const loggedDetails = JSON.stringify(warningSpy.mock.calls[0]);
    expect(loggedDetails).not.toContain(address.city);
    expect(loggedDetails).not.toContain(address.street);
    expect(loggedDetails).not.toContain("32.081811");
    expect(loggedDetails).not.toContain("34.780991");
    warningSpy.mockRestore();
  });

  it("rejects invalid coordinates from the provider", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn().mockResolvedValue({
        ok: true,
        json: async () => ({
          results: [
            validGeoapifyResult({
              lat: 95
            })
          ]
        })
      })
    );

    await expect(geocodePickupLocation(address)).rejects.toMatchObject({
      message: "Geocoding returned invalid coordinates.",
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
      .mockRejectedValueOnce(new Error("network unavailable"))
      .mockResolvedValueOnce({ ok: false });
    vi.stubGlobal("fetch", fetchMock);

    await expect(geocodePickupLocation(address)).rejects.toMatchObject({
      statusCode: 503
    });
    await expect(geocodePickupLocation(address)).rejects.toMatchObject({
      statusCode: 503
    });
  });

  it("returns city suggestions without combining address fields", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn().mockResolvedValue({
        ok: true,
        json: async () => ({
          results: [{
            country_code: "il",
            city: "קריית אונו",
            formatted: "קריית אונו, ישראל"
          }]
        })
      })
    );

    await expect(
      searchPickupAddressSuggestions("קרית", { field: "city" })
    ).resolves.toEqual([{
      label: "קריית אונו",
      city: "קריית אונו",
      street: "",
      houseNumber: ""
    }]);
  });

  it("returns street suggestions for the selected city and preserves separate house numbers", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn().mockResolvedValue({
        ok: true,
        json: async () => ({
          results: [{
            country_code: "il",
            city: "קריית אונו",
            street: "הגדוד העברי",
            formatted: "הגדוד העברי, קריית אונו, ישראל"
          }]
        })
      })
    );

    await expect(
      searchPickupAddressSuggestions("הגדוד העברי", {
        city: "קריית אונו",
        field: "street"
      })
    ).resolves.toEqual([{
      label: "הגדוד העברי, קריית אונו, ישראל",
      city: "קריית אונו",
      street: "הגדוד העברי",
      houseNumber: ""
    }]);
  });
});
