import { beforeEach, describe, expect, it, vi } from "vitest";

const mocks = vi.hoisted(() => ({
  find: vi.fn(),
  updateOne: vi.fn(),
  geocodePickupLocationForStorage: vi.fn()
}));

vi.mock("../../src/models/User.js", () => ({
  default: {
    find: mocks.find,
    updateOne: mocks.updateOne
  }
}));

vi.mock("../../src/services/geocoding.service.js", () => ({
  geocodePickupLocationForStorage: mocks.geocodePickupLocationForStorage
}));

const { backfillPickupLocations, createMissingPickupLocationFilter } =
  await import("../../src/services/pickupLocationBackfill.service.js");

describe("pickup location backfill", () => {
  const user = {
    _id: { toString: () => "user-id" },
    city: "Haifa",
    address: { street: "Herzl", houseNumber: "10" }
  };
  const point = { type: "Point", coordinates: [34.998, 32.819] };

  beforeEach(() => {
    vi.clearAllMocks();
    mocks.geocodePickupLocationForStorage.mockResolvedValue(point);
    mocks.updateOne.mockResolvedValue({ matchedCount: 1 });
    const query = {
      select: vi.fn().mockReturnThis(),
      limit: vi.fn().mockReturnThis(),
      lean: vi.fn().mockReturnThis(),
      cursor: vi.fn().mockReturnValue({
        async *[Symbol.asyncIterator]() {
          yield user;
        }
      })
    };
    mocks.find.mockReturnValue(query);
  });

  it("geocodes eligible users and writes the point and timestamp", async () => {
    await expect(backfillPickupLocations()).resolves.toMatchObject({
      scanned: 1,
      updated: 1,
      skipped: 0,
      failures: []
    });

    expect(mocks.find).toHaveBeenCalledWith(createMissingPickupLocationFilter());
    expect(mocks.geocodePickupLocationForStorage).toHaveBeenCalledWith({
      city: "Haifa",
      street: "Herzl",
      houseNumber: "10"
    });
    expect(mocks.updateOne).toHaveBeenCalledWith(
      expect.objectContaining({
        _id: user._id,
        city: "Haifa",
        "address.street": "Herzl",
        "address.houseNumber": "10"
      }),
      {
        $set: {
          pickupLocation: point,
          pickupLocationGeocodedAt: expect.any(Date)
        }
      },
      { runValidators: true }
    );
  });

  it("reports geocoding failures without writing a location", async () => {
    mocks.geocodePickupLocationForStorage.mockRejectedValue(
      new Error("Pickup address could not be found.")
    );

    await expect(backfillPickupLocations()).resolves.toMatchObject({
      scanned: 1,
      updated: 0,
      failures: [{
        userId: "user-id",
        message: "Pickup address could not be found."
      }]
    });

    expect(mocks.updateOne).not.toHaveBeenCalled();
  });

  it("rejects non-positive batch limits", async () => {
    await expect(backfillPickupLocations({ limit: 0 })).rejects.toThrow(
      "The backfill limit must be a positive integer."
    );
    expect(mocks.find).not.toHaveBeenCalled();
  });
});
