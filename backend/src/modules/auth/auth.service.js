import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import mongoose from "mongoose";

import User from "../../models/User.js"
import EmailVerificationToken from "../../models/EmailVerificationToken.js";
import PasswordResetToken from "../../models/PasswordResetToken.js"

import { generateToken, hashToken } from "../../services/token.service.js";
import { sendEmail } from "../../services/email.service.js";
import { geocodePickupLocationForStorage } from "../../services/geocoding.service.js";

// HELPER FUNCTIONS

// Create an error with an HTTP status code
const createError = (message, statusCode) => {
  const error = new Error(message);
  error.statusCode = statusCode;
  return error;
};

// Token expiration times
const EMAIL_TOKEN_EXPIRATION = 24 * 60 * 60 * 1000; // 24 hours
const RESET_TOKEN_EXPIRATION = 60 * 60 * 1000; // 1 hour

// Return only safe user information
const getSafeUser = (user) => ({
  _id: user._id,
  fullName: user.fullName,
  email: user.email,
  phone: user.phone,
  city: user.city,
  address: user.address,
  pickupLocation: user.pickupLocation,
  profileImage: user.profileImage,
  role: user.role,
  isEmailVerified: user.isEmailVerified,
  isBlocked: user.isBlocked,
  createdAt: user.createdAt,

  // User ratings
  lenderRating: user.lenderRating,
  borrowerRating: user.borrowerRating
});


// 1. REGISTER

export const registerUser = async (userData) => {
  const {
    fullName,
    email,
    password,
    phone,
    city,
    address
  } = userData;

  const normalizedEmail = email.trim().toLowerCase();

  // Check if email already exists
  const existingUser = await User.findOne({
    email: normalizedEmail
  });

  if (existingUser) {
    throw createError("Email already registered", 409);
  }

  const geocodedPickupLocation = await geocodePickupLocationForStorage({
    city,
    street: address.street,
    houseNumber: address.houseNumber
  });

  // Hash password
  const passwordHash = await bcrypt.hash(password, 12);

  // Generate verification token
  const token = generateToken();
  const tokenHash = hashToken(token);

  const session = await mongoose.startSession();

  try {
    // Create user and verification token in one transaction
    await session.withTransaction(async () => {

      const [user] = await User.create(
        [{
          fullName,
          email: normalizedEmail,
          passwordHash,
          phone,
          city,
          address,
          pickupLocation: geocodedPickupLocation,
          pickupLocationGeocodedAt: new Date()
        }],
        { session }
      );

      await EmailVerificationToken.create(
        [{
          userId: user._id,
          tokenHash,
          expiresAt: new Date(
            Date.now() + EMAIL_TOKEN_EXPIRATION
          )
        }],
        { session }
      );

    });

  } catch (error) {
    if (error.code === 11000) {
      throw createError("Email already registered", 409);
    }

    throw error;

  } finally {
    await session.endSession();
  }

  // Send email only after the transaction has committed
  const verificationLink =
    `${process.env.FRONTEND_URL}/verify-email?token=${token}`;

  try {
    await sendEmail({
      to: normalizedEmail,
      subject: "Verify your Dafdefet account",
      text: `Please verify your email: ${verificationLink}`,
      html: `
        <h2>Welcome to Dafdefet!</h2>
        <p>Please click the link below to verify your email:</p>
        <a href="${verificationLink}">Verify Email</a>
        <p>This link expires in 24 hours.</p>
      `
    });

  } catch (error) {
    console.error("Verification email failed:", error);

    const mailError = createError(
      "Registration completed, but the verification email could not be sent. Please request a new verification email.",
      503
    );

    mailError.code = "VERIFICATION_EMAIL_FAILED";
    throw mailError;
  }

  return {
    message: "Registration successful. Please verify your email."
  };
};


// 2. VERIFY EMAIL

export const verifyEmail = async (token) => {

  const tokenHash = hashToken(token);

  const session = await mongoose.startSession();

  try {
    let verifiedUser;

    await session.withTransaction(async () => {

      // Find and mark token as used
      const verificationToken =
        await EmailVerificationToken.findOneAndUpdate(
          {
            tokenHash,
            usedAt: null,
            expiresAt: { $gt: new Date() }
          },
          {
            $set: { usedAt: new Date() }
          },
          {
            new: true,
            session
          }
        );

      if (!verificationToken) {
        throw createError(
          "Invalid, expired or already used verification token",
          400
        );
      }

      // Update user's email verification status
      verifiedUser = await User.findOneAndUpdate(
        {
          _id: verificationToken.userId,
          isEmailVerified: false,
          isDeleted: false
        },
        {
          $set: { isEmailVerified: true }
        },
        {
          new: true,
          session
        }
      );

      if (!verifiedUser) {
        throw createError(
          "User not found or email already verified",
          400
        );
      }

    });

    return {
      message: "Email verified successfully"
    };

  } finally {
    await session.endSession();
  }
};


// 3. RESEND VERIFICATION EMAIL

export const resendVerificationEmail = async (email) => {

  const normalizedEmail = email.trim().toLowerCase();

  const successMessage =
    "If the account requires verification, an email will be sent.";

  const user = await User.findOne({
    email: normalizedEmail,
    isEmailVerified: false,
    isDeleted: false
  });

  // Do not reveal whether an email exists
  if (!user) {
    return { message: successMessage };
  }

  // Blocked users can also verify their email
  // Invalidate previous unused tokens
  const token = generateToken();
  const tokenHash = hashToken(token);

  const session = await mongoose.startSession();

  try {
    await session.withTransaction(async () => {

      await EmailVerificationToken.updateMany(
        {
          userId: user._id,
          usedAt: null
        },
        {
          $set: { usedAt: new Date() }
        },
        { session }
      );

      await EmailVerificationToken.create(
        [{
          userId: user._id,
          tokenHash,
          expiresAt: new Date(
            Date.now() + EMAIL_TOKEN_EXPIRATION
          )
        }],
        { session }
      );

    });

  } finally {
    await session.endSession();
  }

  const verificationLink =
    `${process.env.FRONTEND_URL}/verify-email?token=${token}`;

  try {
    await sendEmail({
      to: user.email,
      subject: "Verify your Dafdefet account",
      text: `Verify your email: ${verificationLink}`,
      html: `
        <h2>Email verification</h2>
        <p>Click the link below to verify your email:</p>
        <a href="${verificationLink}">Verify Email</a>
        <p>This link expires in 24 hours.</p>
      `
    });

  } catch (error) {
    console.error("Verification email failed:", error);

    throw createError(
      "Unable to send verification email. Please try again.",
      503
    );
  }

  return { message: successMessage };
};


// 4. LOGIN

export const loginUser = async ({ email, password }) => {

  const normalizedEmail = email.trim().toLowerCase();

  // Find user and include passwordHash
  const user = await User.findOne({
    email: normalizedEmail
  }).select("+passwordHash");

  if (!user || user.isDeleted) {
    throw createError("Invalid email or password", 401);
  }

  // Check password
  const isPasswordCorrect = await bcrypt.compare(
    password,
    user.passwordHash
  );

  if (!isPasswordCorrect) {
    throw createError("Invalid email or password", 401);
  }

  // Check email verification
  if (!user.isEmailVerified) {
    const error = createError(
      "Please verify your email before logging in",
      403
    );

    error.code = "EMAIL_NOT_VERIFIED";

    throw error;
  }

  // Blocked users CAN log in.
  // Their restrictions will be checked in business services.

  if (!process.env.JWT_SECRET) {
    throw createError("Server configuration error", 500);
  }

  // Create JWT
  const authToken = jwt.sign(
    {
      userId: user._id.toString(),
      role: user.role
    },
    process.env.JWT_SECRET,
    {
      expiresIn: process.env.JWT_EXPIRES_IN || "1d"
    }
  );

  return {
    token: authToken,
    user: getSafeUser(user)
  };
};


// 5. FORGOT PASSWORD

export const forgotPassword = async (email) => {

  const normalizedEmail = email.trim().toLowerCase();

  const successMessage =
    "If an account exists with this email, a reset link will be sent.";

  const user = await User.findOne({
    email: normalizedEmail,
    isDeleted: false
  });

  // Same response whether user exists or not
  if (!user) {
    return { message: successMessage };
  }

  // Blocked users can also reset their password
  const token = generateToken();
  const tokenHash = hashToken(token);

  const session = await mongoose.startSession();

  try {
    await session.withTransaction(async () => {

      // Invalidate previous unused reset tokens
      await PasswordResetToken.updateMany(
        {
          userId: user._id,
          usedAt: null
        },
        {
          $set: { usedAt: new Date() }
        },
        { session }
      );

      // Save new token
      await PasswordResetToken.create(
        [{
          userId: user._id,
          tokenHash,
          expiresAt: new Date(
            Date.now() + RESET_TOKEN_EXPIRATION
          )
        }],
        { session }
      );

    });

  } finally {
    await session.endSession();
  }

  const resetLink =
    `${process.env.FRONTEND_URL}/reset-password?token=${token}`;

  try {
    await sendEmail({
      to: user.email,
      subject: "Reset your Dafdefet password",
      text: `Reset your password: ${resetLink}`,
      html: `
        <h2>Password Reset</h2>
        <p>Click the link below to reset your password:</p>
        <a href="${resetLink}">Reset Password</a>
        <p>This link expires in 1 hour.</p>
      `
    });

  } catch (error) {
    console.error("Password reset email failed:", error);

    // Keep the response generic to avoid revealing account existence
    return { message: successMessage };
  }

  return { message: successMessage };
};


// 6. RESET PASSWORD

export const resetPassword = async ({ token, newPassword }) => {

  const tokenHash = hashToken(token);

  // Hash the new password before starting the transaction
  const passwordHash = await bcrypt.hash(newPassword, 12);

  const session = await mongoose.startSession();

  try {
    await session.withTransaction(async () => {

      // Find valid token and mark it as used
      const resetToken = await PasswordResetToken.findOneAndUpdate(
        {
          tokenHash,
          usedAt: null,
          expiresAt: { $gt: new Date() }
        },
        {
          $set: { usedAt: new Date() }
        },
        {
          new: true,
          session
        }
      );

      if (!resetToken) {
        throw createError(
          "Invalid, expired or already used reset token",
          400
        );
      }

      // Update user password
      const user = await User.findOneAndUpdate(
        {
          _id: resetToken.userId,
          isDeleted: false
        },
        {
          $set: { passwordHash }
        },
        {
          new: true,
          session
        }
      );

      if (!user) {
        throw createError(
          "Unable to reset password",
          400
        );
      }

      // Invalidate all other unused reset tokens
      await PasswordResetToken.updateMany(
        {
          userId: user._id,
          usedAt: null
        },
        {
          $set: { usedAt: new Date() }
        },
        { session }
      );

    });

    return {
      message: "Password reset successfully"
    };

  } finally {
    await session.endSession();
  }
};


// 7. GET ME

export const getMe = async (userId) => {

  const user = await User.findOne({
    _id: userId,
    isDeleted: false
  });

  if (!user) {
    throw createError("User not found", 404);
  }

  // Blocked users can still view their profile
  return getSafeUser(user);
};
