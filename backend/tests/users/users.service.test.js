import { beforeEach, describe, expect, it, vi } from "vitest";

const mocks = vi.hoisted(() => ({
  findOne: vi.fn(),
  findOneAndUpdate: vi.fn(),
  geocodePickupLocationForStorage: vi.fn()
}));

vi.mock("../../src/models/User.js", () => ({
  default: {
    findOne: mocks.findOne,
    findOneAndUpdate: mocks.findOneAndUpdate
  }
}));

vi.mock("../../src/services/geocoding.service.js", () => ({
  geocodePickupLocationForStorage: mocks.geocodePickupLocationForStorage
}));

const { getUserProfile, updateUserProfile } = await import(
  "../../src/modules/users/users.service.js"
);

const pickupAddress = {
  city: "Haifa",
  street: "Herzl",
  houseNumber: "10"
};

const pickupLocation = {
  ...pickupAddress,
  coordinates: {
    type: "Point",
    coordinates: [34.998, 32.819]
  }
};

describe("user profile pickup location", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mocks.geocodePickupLocationForStorage.mockResolvedValue(pickupLocation);
  });

  it("returns pickup location on profile reads", async () => {
    mocks.findOne.mockResolvedValue({
      _id: "user-id",
      pickupLocation
    });

    await expect(getUserProfile("user-id")).resolves.toMatchObject({
      pickupLocation
    });
  });

  it("geocodes an updated address, saves it, and returns GeoJSON", async () => {
    mocks.findOneAndUpdate.mockResolvedValue({
      _id: "user-id",
      fullName: "Test User",
      email: "test@example.com",
      phone: "0501234567",
      city: "Haifa",
      address: { street: "Old Street", houseNumber: "1" },
      pickupLocation
    });

    const result = await updateUserProfile("user-id", {
      pickupLocation: pickupAddress
    });

    expect(mocks.geocodePickupLocationForStorage).toHaveBeenCalledWith(
      pickupAddress
    );
    expect(mocks.findOneAndUpdate).toHaveBeenCalledWith(
      { _id: "user-id", isDeleted: false },
      {
        $set: {
          pickupLocation,
          pickupLocationGeocodedAt: expect.any(Date)
        }
      },
      { new: true, runValidators: true }
    );
    expect(result.pickupLocation).toEqual(pickupLocation);
  });

  it("does not save an address when geocoding fails", async () => {
    mocks.geocodePickupLocationForStorage.mockRejectedValue(
      Object.assign(new Error("Pickup address could not be verified."), {
        statusCode: 422
      })
    );

    await expect(updateUserProfile("user-id", {
      pickupLocation: pickupAddress
    })).rejects.toMatchObject({ statusCode: 422 });

    expect(mocks.findOneAndUpdate).not.toHaveBeenCalled();
  });
});
