const GEOAPIFY_GEOCODING_URL =
  "https://api.geoapify.com/v1/geocode/search";
const MIN_ADDRESS_CONFIDENCE = 0.75;
const MIN_CITY_AND_STREET_CONFIDENCE = 0.9;

const createError = (message, statusCode) => {
  const error = new Error(message);
  error.statusCode = statusCode;
  return error;
};

const normalizeAddressPart = (value) =>
  (typeof value === "string" ? value : "")
    .normalize("NFKC")
    .toLowerCase()
    .normalize("NFD")
    .replace(/\p{M}/gu, "")
    .replace(/[^\p{L}\p{N}]+/gu, " ")
    .trim()
    .replace(/\s+/g, " ");

const confidenceMeetsThreshold = (value, threshold) =>
  typeof value === "number" && Number.isFinite(value) && value >= threshold;

const getAddressMatchDiagnostics = (result, address) => {
  const rank = result?.rank;

  const checks = {
    countryMatches:
      typeof result?.country_code === "string" &&
      result.country_code.toLowerCase() === "il",
    isBuilding: result?.result_type === "building",
    isFullMatch: rank?.match_type === "full_match",
    addressConfidence:
      confidenceMeetsThreshold(rank?.confidence, MIN_ADDRESS_CONFIDENCE),
    cityConfidence:
      confidenceMeetsThreshold(
        rank?.confidence_city_level,
        MIN_CITY_AND_STREET_CONFIDENCE
      ),
    streetConfidence:
      confidenceMeetsThreshold(
        rank?.confidence_street_level,
        MIN_CITY_AND_STREET_CONFIDENCE
      ),
    buildingConfidence:
      confidenceMeetsThreshold(
        rank?.confidence_building_level,
        MIN_ADDRESS_CONFIDENCE
      ),
    cityMatches:
      normalizeAddressPart(result?.city) === normalizeAddressPart(address.city),
    streetMatches:
      normalizeAddressPart(result?.street) ===
      normalizeAddressPart(address.street),
    houseNumberMatches:
      normalizeAddressPart(result?.housenumber) ===
      normalizeAddressPart(address.houseNumber)
  };

  return {
    ...checks,
    accepted: Object.values(checks).every(Boolean),
    resultType: result?.result_type ?? null,
    matchType: rank?.match_type ?? null,
    confidence: Number.isFinite(rank?.confidence) ? rank.confidence : null,
    cityConfidenceScore: Number.isFinite(rank?.confidence_city_level)
      ? rank.confidence_city_level
      : null,
    streetConfidenceScore: Number.isFinite(rank?.confidence_street_level)
      ? rank.confidence_street_level
      : null,
    buildingConfidenceScore: Number.isFinite(rank?.confidence_building_level)
      ? rank.confidence_building_level
      : null
  };
};

const matchesFullIsraeliAddress = (result, address) =>
  getAddressMatchDiagnostics(result, address).accepted;

const logAddressVerificationFailure = (results, address) => {
  console.warn("Geoapify could not verify pickup address", {
    resultCount: results.length,
    candidates: results.map((result) =>
      getAddressMatchDiagnostics(result, address)
    )
  });
};

export const geocodePickupLocation = async ({
  city,
  street,
  houseNumber
}) => {
  const address = {
    city: typeof city === "string" ? city.trim() : "",
    street: typeof street === "string" ? street.trim() : "",
    houseNumber: typeof houseNumber === "string" ? houseNumber.trim() : ""
  };
  if (!address.city || !address.street || !address.houseNumber) {
    throw createError("A complete pickup address is required.", 400);
  }

  const apiKey = process.env.GEOAPIFY_API_KEY?.trim();
  if (!apiKey) {
    throw createError(
      "Pickup address geocoding is not configured on the server.",
      503
    );
  }

  const url = new URL(GEOAPIFY_GEOCODING_URL);
  url.searchParams.set("housenumber", address.houseNumber);
  url.searchParams.set("street", address.street);
  url.searchParams.set("city", address.city);
  url.searchParams.set("country", "Israel");
  url.searchParams.set("filter", "countrycode:il");
  url.searchParams.set("lang", "he");
  url.searchParams.set("format", "json");
  url.searchParams.set("limit", "5");
  url.searchParams.set("apiKey", apiKey);

  let response;
  try {
    response = await fetch(url, {
      signal: AbortSignal.timeout(10000)
    });
  } catch {
    throw createError("Pickup address geocoding service is unavailable.", 503);
  }

  if (!response.ok) {
    throw createError("Pickup address geocoding service is unavailable.", 503);
  }

  let data;
  try {
    data = await response.json();
  } catch {
    throw createError(
      "Pickup address geocoding service returned an invalid response.",
      503
    );
  }

  if (!data || typeof data !== "object") {
    throw createError(
      "Pickup address geocoding service returned an invalid response.",
      503
    );
  }

  if (Array.isArray(data.results) && data.results.length === 0) {
    throw createError("Pickup address could not be found.", 422);
  }

  if (!Array.isArray(data.results)) {
    throw createError(
      "Pickup address geocoding service returned an invalid response.",
      503
    );
  }

  const matchingResult = data.results.find((result) =>
    matchesFullIsraeliAddress(result, address)
  );
  if (!matchingResult) {
    logAddressVerificationFailure(data.results, address);
    throw createError(
      "Pickup address could not be verified at building-level accuracy.",
      422
    );
  }

  const { lat: latitude, lon: longitude } = matchingResult;
  if (
    !Number.isFinite(latitude) ||
    !Number.isFinite(longitude) ||
    latitude < -90 ||
    latitude > 90 ||
    longitude < -180 ||
    longitude > 180
  ) {
    throw createError("Geocoding returned invalid coordinates.", 503);
  }

  return { longitude, latitude };
};

export const geocodePickupLocationForStorage = async (pickupAddress) => {
  const address = {
    city:
      typeof pickupAddress.city === "string"
        ? pickupAddress.city.trim()
        : pickupAddress.city,
    street:
      typeof pickupAddress.street === "string"
        ? pickupAddress.street.trim()
        : pickupAddress.street,
    houseNumber:
      typeof pickupAddress.houseNumber === "string"
        ? pickupAddress.houseNumber.trim()
        : pickupAddress.houseNumber
  };
  const { longitude, latitude } = await geocodePickupLocation(address);

  return {
    coordinates: {
      type: "Point",
      coordinates: [longitude, latitude]
    }
  };
};
