const GOOGLE_GEOCODING_URL =
  "https://geocode.googleapis.com/v4/geocode/address";

const CITY_COMPONENT_TYPES = [
  "locality",
  "postal_town",
  "administrative_area_level_2"
];

const createError = (message, statusCode) => {
  const error = new Error(message);
  error.statusCode = statusCode;
  return error;
};

const normalizeAddressPart = (value) =>
  value.normalize("NFKC").trim().toLocaleLowerCase().replace(/\s+/g, " ");

const addressTokens = (value) =>
  normalizeAddressPart(value)
    .replace(/[^\p{L}\p{N}]+/gu, " ")
    .split(" ")
    .filter(Boolean);

const containsAddressPhrase = (actual, expected) => {
  const actualTokens = addressTokens(actual);
  const expectedTokens = addressTokens(expected);

  return (
    expectedTokens.length > 0 &&
    actualTokens.some((_, start) =>
      expectedTokens.every(
        (token, offset) => actualTokens[start + offset] === token
      )
    )
  );
};

const componentMatches = (component, type, value) =>
  Array.isArray(component?.types) &&
  typeof component.longText === "string" &&
  component.types.includes(type) &&
  (type === "route"
    ? containsAddressPhrase(component.longText, value)
    : normalizeAddressPart(component.longText) === normalizeAddressPart(value));

const matchesFullIsraeliAddress = (result, address) => {
  if (
    !Array.isArray(result?.types) ||
    !result.types.some((type) =>
      ["street_address", "premise"].includes(type)
    ) ||
    result.granularity !== "ROOFTOP"
  ) {
    return false;
  }

  const components = result.addressComponents;
  if (!Array.isArray(components)) {
    return false;
  }

  const hasHouseNumber = components.some((component) =>
    componentMatches(component, "street_number", address.houseNumber)
  );
  const hasStreet = components.some((component) =>
    componentMatches(component, "route", address.street)
  );
  const hasCity = components.some(
    (component) =>
      Array.isArray(component?.types) &&
      typeof component.longText === "string" &&
      component.types.some((type) => CITY_COMPONENT_TYPES.includes(type)) &&
      normalizeAddressPart(component.longText) ===
        normalizeAddressPart(address.city)
  );
  const isIsrael = components.some(
    (component) =>
      Array.isArray(component?.types) &&
      component.types.includes("country") &&
      component.shortText === "IL"
  );

  return hasHouseNumber && hasStreet && hasCity && isIsrael;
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

  const apiKey = process.env.GOOGLE_MAPS_API_KEY?.trim();
  if (!apiKey) {
    throw createError(
      "Pickup address geocoding is not configured on the server.",
      503
    );
  }

  const url = new URL(GOOGLE_GEOCODING_URL);
  url.searchParams.set(
    "address.addressLines",
    `${address.houseNumber} ${address.street}`
  );
  url.searchParams.set("address.locality", address.city);
  url.searchParams.set("address.regionCode", "IL");
  url.searchParams.set("regionCode", "IL");

  let response;
  try {
    response = await fetch(url, {
      headers: {
        "X-Goog-Api-Key": apiKey,
        "X-Goog-FieldMask":
          "results.location,results.granularity,results.types,results.addressComponents"
      },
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
    throw createError(
      "Pickup address could not be verified at rooftop-level accuracy.",
      422
    );
  }

  const { latitude, longitude } = matchingResult.location || {};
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
    ...address,
    coordinates: {
      type: "Point",
      coordinates: [longitude, latitude]
    }
  };
};
