import { describe, expect, it } from "vitest";
import User from "../../src/models/User.js";

const userFields = {
  fullName: "Test User",
  email: "test@example.com",
  passwordHash: "hashed-password",
  phone: "0501234567",
  city: "Haifa",
  address: {
    street: "Old Street",
    houseNumber: "1"
  }
};

const pickupLocation = {
  city: "Haifa",
  street: "Herzl",
  houseNumber: "10",
  coordinates: {
    type: "Point",
    coordinates: [34.998, 32.819]
  }
};

describe("User pickup location model", () => {
  it("validates and serializes the GeoJSON pickup point", async () => {
    const user = new User({ ...userFields, pickupLocation });

    await expect(user.validate()).resolves.toBeUndefined();
    expect(user.toObject().pickupLocation).toEqual(pickupLocation);

    const retrievedUser = User.hydrate(user.toObject());
    expect(retrievedUser.pickupLocation.toObject()).toEqual(pickupLocation);
  });

  it("keeps pickup location optional for existing users", async () => {
    const user = new User(userFields);

    await expect(user.validate()).resolves.toBeUndefined();
    expect(user.toObject()).not.toHaveProperty("pickupLocation");
  });

  it("rejects malformed or out-of-range coordinates", async () => {
    const user = new User({
      ...userFields,
      pickupLocation: {
        ...pickupLocation,
        coordinates: {
          type: "Point",
          coordinates: [34.998, 95]
        }
      }
    });

    await expect(user.validate()).rejects.toMatchObject({
      errors: {
        "pickupLocation.coordinates.coordinates": expect.anything()
      }
    });
  });
});
