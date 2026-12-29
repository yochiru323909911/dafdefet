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

describe("address validation", () => {
  it("uses the existing city and address fields for registration geocoding", () => {
    const { error, value } = registerSchema.validate(registration);

    expect(error).toBeUndefined();
    expect(value).not.toHaveProperty("pickupLocation");
  });

  it("rejects a second client-supplied pickup address during registration", () => {
    expect(registerSchema.validate({
      ...registration,
      pickupLocation: { city: "Haifa", street: "Herzl", houseNumber: "10" }
    }).error).toBeDefined();
  });

  it("rejects a separate pickupLocation field on profile updates", () => {
    expect(updateProfileSchema.validate({
      pickupLocation: { type: "Point", coordinates: [34.998, 32.819] }
    }).error).toBeDefined();
  });
});
