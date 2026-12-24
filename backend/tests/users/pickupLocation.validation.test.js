import { describe, expect, it } from "vitest";
import { registerSchema } from "../../src/modules/auth/auth.validation.js";
import { updateProfileSchema } from "../../src/modules/users/users.validation.js";

const registration = {
  fullName: "Test User",
  email: "test@example.com",
  password: "password123",
  phone: "0501234567",
  city: "Haifa",
  address: { street: "Old Street", houseNumber: "1" }
};

const pickupAddress = {
  city: "Haifa",
  street: "Herzl",
  houseNumber: "10"
};

describe("pickup location validation", () => {
  it("allows registration without pickup address for existing clients", () => {
    expect(registerSchema.validate(registration).error).toBeUndefined();
  });

  it("accepts a complete pickup address on registration and profile update", () => {
    expect(registerSchema.validate({
      ...registration,
      pickupLocation: pickupAddress
    }).error).toBeUndefined();
    expect(updateProfileSchema.validate({
      pickupLocation: pickupAddress
    }).error).toBeUndefined();
  });

  it("rejects incomplete addresses and client-supplied coordinates", () => {
    expect(updateProfileSchema.validate({
      pickupLocation: { city: "Haifa" }
    }).error).toBeDefined();

    expect(updateProfileSchema.validate({
      pickupLocation: {
        ...pickupAddress,
        coordinates: { type: "Point", coordinates: [34.998, 32.819] }
      }
    }).error).toBeDefined();
  });
});
