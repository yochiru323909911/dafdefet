import User from '../../models/User.js'
import EmailVerificationToken from "../../models/EmailVerificationToken.js";
import PasswordResetToken from "../../models/PasswordResetToken.js";
import bcrypt from "bcryptjs";
import { geocodePickupLocationForStorage } from "../../services/geocoding.service.js";
import { isValidPickupAddress } from "../../utils/pickupLocation.js";

// error helper
const createError = (message, statusCode) => {
    const error = new Error(message);
    error.statusCode = statusCode;
    return error;
};

// GET USER PROFILE

export const getUserProfile = async (userId) => {
    const user = await User.findOne({
        _id: userId,
        isDeleted: false
    });

    if (!user) {
        throw createError("User not found", 404);
    }

    return {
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
        isBlocked: user.isBlocked
    };
};


// UPDATE USER PROFILE

export const updateUserProfile = async (userId, updateData) => {

    const updateFields = {};
    const shouldGeocodeAddress =
        updateData.city !== undefined ||
        updateData.address?.street !== undefined ||
        updateData.address?.houseNumber !== undefined;

    // Update simple fields
    if (updateData.fullName !== undefined) {
        updateFields.fullName = updateData.fullName;
    }

    if (updateData.phone !== undefined) {
        updateFields.phone = updateData.phone;
    }

    if (updateData.city !== undefined) {
        updateFields.city = updateData.city;
    }

    // Update address fields individually
    if (updateData.address) {
        Object.entries(updateData.address).forEach(([key, value]) => {
            updateFields[`address.${key}`] = value;
        });
    }

    if (shouldGeocodeAddress) {
        const currentUser = await User.findOne({
            _id: userId,
            isDeleted: false
        });

        if (!currentUser) {
            throw createError("User not found", 404);
        }

        const address = {
            ...(currentUser.address?.toObject?.() || currentUser.address || {}),
            ...updateData.address
        };
        const geocodingAddress = {
            city: updateData.city ?? currentUser.city,
            street: address.street,
            houseNumber: address.houseNumber
        };

        if (!isValidPickupAddress({
            city: geocodingAddress.city,
            address: geocodingAddress
        })) {
            throw createError("A complete pickup address is required.", 400);
        }

        updateFields.pickupLocation = await geocodePickupLocationForStorage(
            geocodingAddress
        );
        updateFields.pickupLocationGeocodedAt = new Date();
    }

    const updatedUser = await User.findOneAndUpdate(
        {
            _id: userId,
            isDeleted: false
        },
        {
            $set: updateFields
        },
        {
            new: true,
            runValidators: true
        }
    );

    if (!updatedUser) {
        throw createError("User not found", 404);
    }

    return {
        _id: updatedUser._id,
        fullName: updatedUser.fullName,
        email: updatedUser.email,
        phone: updatedUser.phone,
        city: updatedUser.city,
        address: updatedUser.address,
        pickupLocation: updatedUser.pickupLocation,
        profileImage: updatedUser.profileImage,
        role: updatedUser.role,
        isEmailVerified: updatedUser.isEmailVerified,
        isBlocked: updatedUser.isBlocked
    };
};


//change password
export const changeUserPassword = async (
    userId,
    currentPassword,
    newPassword
) => {
    // Find user and include passwordHash
    const user = await User.findOne({
        _id: userId,
        isDeleted: false
    }).select("+passwordHash");

    if (!user) {
        throw createError("User not found", 404);
    }

    // Verify current password
    const isPasswordCorrect = await bcrypt.compare(
        currentPassword,
        user.passwordHash
    );

    if (!isPasswordCorrect) {
        throw createError("Current password is incorrect", 400);
    }

    // Hash new password
    const passwordHash = await bcrypt.hash(newPassword, 12);

    // Save new password
    user.passwordHash = passwordHash;
    await user.save();
    
    // Invalidate active password reset tokens
    await PasswordResetToken.updateMany(
    {
        userId,
        usedAt: null
    },
    {
        $set: { usedAt: new Date() }
    }
);

    return {
        message: "Password changed successfully"
    };
};

//soft delete user
export const deleteUser = async (userId) => {
    const user = await User.findOne({
        _id: userId,
        isDeleted: false
    });

    if (!user) {
        throw createError("User not found", 404);
    }

    const deletedAt = new Date();

    // Invalidate active email verification tokens
    await EmailVerificationToken.updateMany(
        {
            userId,
            usedAt: null
        },
        {
            $set: { usedAt: deletedAt }
        }
    );

    // Invalidate active password reset tokens
    await PasswordResetToken.updateMany(
        {
            userId,
            usedAt: null
        },
        {
            $set: { usedAt: deletedAt }
        }
    );

    // Soft delete user
    user.isDeleted = true;
    user.deletedAt = deletedAt;

    await user.save();

    return {
        message: "Account deleted successfully"
    };
};

// GET PUBLIC USER PROFILE
export const getPublicUserProfile = async (userId) => {
    const user = await User.findOne({
        _id: userId,
        isDeleted: false
    }).select(
        "fullName profileImage lenderRating borrowerRating"
    );

    if (!user) {
        throw createError("User not found", 404);
    }

    return {
        _id: user._id,
        fullName: user.fullName,
        profileImage: user.profileImage,
        lenderRating: user.lenderRating,
        borrowerRating: user.borrowerRating
    };
};


