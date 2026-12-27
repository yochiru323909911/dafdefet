import User from "../models/User.js";
import { geocodePickupLocationForStorage } from "./geocoding.service.js";

export const createMissingPickupLocationFilter = () => ({
  isDeleted: { $ne: true },
  "pickupLocation.type": { $ne: "Point" },
  city: { $type: "string" },
  "address.street": { $type: "string" },
  "address.houseNumber": { $type: "string" }
});

export async function backfillPickupLocations({ limit } = {}) {
  if (limit !== undefined && (!Number.isInteger(limit) || limit < 1)) {
    throw new RangeError("The backfill limit must be a positive integer.");
  }

  let query = User.find(createMissingPickupLocationFilter())
    .select("_id city address.street address.houseNumber");
  if (limit !== undefined) {
    query = query.limit(limit);
  }

  let scanned = 0;
  let updated = 0;
  let skipped = 0;
  const failures = [];

  for await (const user of query.lean().cursor()) {
    scanned += 1;
    try {
      const pickupLocation = await geocodePickupLocationForStorage({
        city: user.city,
        street: user.address?.street,
        houseNumber: user.address?.houseNumber
      });
      const result = await User.updateOne(
        {
          _id: user._id,
          isDeleted: { $ne: true },
          city: user.city,
          "address.street": user.address?.street,
          "address.houseNumber": user.address?.houseNumber,
          "pickupLocation.type": { $ne: "Point" }
        },
        {
          $set: {
            pickupLocation,
            pickupLocationGeocodedAt: new Date()
          }
        },
        { runValidators: true }
      );

      if (result.matchedCount === 1) {
        updated += 1;
      } else {
        skipped += 1;
      }
    } catch (error) {
      failures.push({
        userId: user._id.toString(),
        message: error instanceof Error ? error.message : String(error)
      });
    }
  }

  return { scanned, updated, skipped, failures };
}
