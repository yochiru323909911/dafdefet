export function isValidPickupLocation(pickupLocation) {
  const coordinates = pickupLocation?.coordinates?.coordinates;
  return (
    typeof pickupLocation?.city === 'string' &&
    pickupLocation.city.trim().length > 0 &&
    typeof pickupLocation?.street === 'string' &&
    pickupLocation.street.trim().length > 0 &&
    typeof pickupLocation?.houseNumber === 'string' &&
    pickupLocation.houseNumber.trim().length > 0 &&
    pickupLocation.coordinates?.type === 'Point' &&
    Array.isArray(coordinates) &&
    coordinates.length === 2 &&
    Number.isFinite(coordinates[0]) &&
    Number.isFinite(coordinates[1]) &&
    coordinates[0] >= -180 &&
    coordinates[0] <= 180 &&
    coordinates[1] >= -90 &&
    coordinates[1] <= 90
  );
}
