
import mongoose from "mongoose";

const geoPointSchema = new mongoose.Schema(
  {
    type: {
      type: String,
      enum: ["Point"],
      required: true
    },
    coordinates: {
      type: [Number],
      required: true,
      validate: {
        validator: (coordinates) =>
          coordinates.length === 2 &&
          Number.isFinite(coordinates[0]) &&
          Number.isFinite(coordinates[1]) &&
          coordinates[0] >= -180 &&
          coordinates[0] <= 180 &&
          coordinates[1] >= -90 &&
          coordinates[1] <= 90,
        message: "Coordinates must be [longitude, latitude] within valid ranges."
      }
    }
  },
  { _id: false }
);

const pickupLocationSchema = new mongoose.Schema(
  {
    coordinates: { type: geoPointSchema, required: true }
  },
  { _id: false }
);

const userSchema = new mongoose.Schema(
  {
    fullName: {
      type: String,
      required: true,
      trim: true,
      minlength: 2,
      maxlength: 100
    },

    email: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true
    },

    passwordHash: {
      type: String,
      required: true,
      select: false
    },

    phone: {
      type: String,
      required: true,
      trim: true
    },

    city: {
      type: String,
      required: true,
      trim: true
    },

    address: {
      street: { type: String, required: true, trim: true },
      houseNumber: { type: String, required: true, trim: true },
      apartment: { type: String, trim: true },
      floor: { type: String, trim: true },
      entrance: { type: String, trim: true },
      notes: { type: String, trim: true }
    },

    pickupLocation: {
      type: pickupLocationSchema,
      default: undefined
    },

    pickupLocationGeocodedAt: {
      type: Date,
      default: undefined,
      select: false
    },

    profileImage: {
      type: String,
      default: null
    },

    role: {
      type: String,
      enum: ["user", "admin"],
      default: "user"
    },

    isEmailVerified: {
      type: Boolean,
      default: false
    },

    isBlocked: {
      type: Boolean,
      default: false
    },

    // Average rating received as a lender
    lenderRating: {
      type: Number,
      default: 0,
      min: 0,
      max: 5
    },

    // Average rating received as a borrower
    borrowerRating: {
      type: Number,
      default: 0,
      min: 0,
      max: 5
    },

    // Added for Admin: stores overdue loans dismissed by an admin unblock
    adminUnblockedLoanIds: [{
      type: mongoose.Schema.Types.ObjectId,
      ref: "Loan"
    }],

    isDeleted: {
      type: Boolean,
      default: false
    },

    deletedAt: {
      type: Date,
      default: null
    }
  },
  {
    timestamps: true
  }
);

const User = mongoose.model("User", userSchema);

export default User;
