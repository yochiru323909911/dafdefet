export function isValidPickupLocation(pickupLocation) {
  const coordinates = pickupLocation?.coordinates?.coordinates;
  return (
    pickupLocation?.coordinates?.type === 'Point' &&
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

export function isValidPickupAddress(user) {
  return (
    typeof user?.city === 'string' &&
    user.city.trim().length > 0 &&
    typeof user?.address?.street === 'string' &&
    user.address.street.trim().length > 0 &&
    typeof user?.address?.houseNumber === 'string' &&
    user.address.houseNumber.trim().length > 0
  );
}
