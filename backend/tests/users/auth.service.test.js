import { beforeEach, describe, expect, it, vi } from "vitest";

const mocks = vi.hoisted(() => ({
  startSession: vi.fn(),
  userFindOne: vi.fn(),
  userCreate: vi.fn(),
  verificationTokenCreate: vi.fn(),
  hashPassword: vi.fn(),
  generateToken: vi.fn(),
  hashToken: vi.fn(),
  sendEmail: vi.fn(),
  geocodePickupLocationForStorage: vi.fn()
}));

vi.mock("mongoose", () => ({
  default: { startSession: mocks.startSession }
}));

vi.mock("../../src/models/User.js", () => ({
  default: {
    findOne: mocks.userFindOne,
    create: mocks.userCreate
  }
}));

vi.mock("../../src/models/EmailVerificationToken.js", () => ({
  default: { create: mocks.verificationTokenCreate }
}));

vi.mock("../../src/models/PasswordResetToken.js", () => ({
  default: {}
}));

vi.mock("bcryptjs", () => ({
  default: { hash: mocks.hashPassword }
}));

vi.mock("../../src/services/token.service.js", () => ({
  generateToken: mocks.generateToken,
  hashToken: mocks.hashToken
}));

vi.mock("../../src/services/email.service.js", () => ({
  sendEmail: mocks.sendEmail
}));

vi.mock("../../src/services/geocoding.service.js", () => ({
  geocodePickupLocationForStorage: mocks.geocodePickupLocationForStorage
}));

const { registerUser } = await import(
  "../../src/modules/auth/auth.service.js"
);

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

const geocodedPickupLocation = {
  ...pickupAddress,
  coordinates: {
    type: "Point",
    coordinates: [34.998, 32.819]
  }
};

describe("registration pickup location persistence", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mocks.userFindOne.mockResolvedValue(null);
    mocks.hashPassword.mockResolvedValue("hashed-password");
    mocks.generateToken.mockReturnValue("verification-token");
    mocks.hashToken.mockReturnValue("hashed-token");
    mocks.userCreate.mockResolvedValue([{ _id: "user-id" }]);
    mocks.verificationTokenCreate.mockResolvedValue([]);
    mocks.sendEmail.mockResolvedValue(undefined);
    mocks.geocodePickupLocationForStorage.mockResolvedValue(
      geocodedPickupLocation
    );
    mocks.startSession.mockResolvedValue({
      withTransaction: async (callback) => callback(),
      endSession: vi.fn().mockResolvedValue(undefined)
    });
  });

  it("geocodes and passes the pickup address to User.create", async () => {
    await registerUser({ ...registration, pickupLocation: pickupAddress });

    expect(mocks.geocodePickupLocationForStorage).toHaveBeenCalledWith(
      pickupAddress
    );
    expect(mocks.userCreate).toHaveBeenCalledWith(
      [
        expect.objectContaining({
          email: "test@example.com",
          pickupLocation: geocodedPickupLocation,
          pickupLocationGeocodedAt: expect.any(Date)
        })
      ],
      { session: expect.any(Object) }
    );
  });

  it("continues registering users without a pickup location", async () => {
    await registerUser(registration);

    expect(mocks.geocodePickupLocationForStorage).not.toHaveBeenCalled();
    expect(mocks.userCreate).toHaveBeenCalledWith(
      [expect.not.objectContaining({ pickupLocation: expect.anything() })],
      { session: expect.any(Object) }
    );
  });

  it("does not create a user when pickup address geocoding fails", async () => {
    mocks.geocodePickupLocationForStorage.mockRejectedValue(
      Object.assign(new Error("Pickup address could not be verified."), {
        statusCode: 422
      })
    );

    await expect(registerUser({
      ...registration,
      pickupLocation: pickupAddress
    })).rejects.toMatchObject({ statusCode: 422 });

    expect(mocks.userCreate).not.toHaveBeenCalled();
  });
});
