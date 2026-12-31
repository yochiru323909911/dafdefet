import {
    changeUserPassword,
    deleteUser,
    getUserProfile,
    getPublicUserProfile,
    updateUserProfile
} from "./users.service.js";

// Error helper
const errorHandler = (res, error, message) => {
    console.error(`${message}:`, error);

    return res.status(error.statusCode || 500).json({
        message: error.statusCode
            ? error.message
            : "Internal server error"
    });
};


// Get personal profile
export const getProfile = async (req, res) => {
    try {
        const userId = req.user.userId;

        const user = await getUserProfile(userId);

        return res.status(200).json({
            message: "Profile retrieved successfully",
            user
        });

    } catch (error) {
        return errorHandler(res, error, "get profile error");
    }
};


// Get public profile of another user
export const getPublicProfile = async (req, res) => {
    try {
        const user = await getPublicUserProfile(req.params.userId);

        return res.status(200).json({
            message: "Public profile retrieved successfully",
            user
        });

    } catch (error) {
        return errorHandler(res, error, "get public profile error");
    }
};


// Update user profile
export const updateProfile = async (req, res) => {
    try {
        const userId = req.user.userId;
        const updateData = req.body;

        const updatedUser = await updateUserProfile(
            userId,
            updateData
        );

        return res.status(200).json({
            message: "Profile updated successfully",
            user: updatedUser
        });

    } catch (error) {
        return errorHandler(res, error, "update profile error");
    }
};


// Change user password
export const changePassword = async (req, res) => {
    try {
        const userId = req.user.userId;
        const currentPassword = req.body.currentPassword;
        const newPassword = req.body.newPassword;

        const result = await changeUserPassword(
            userId,
            currentPassword,
            newPassword
        );

        return res.status(200).json(result);

    } catch (error) {
        return errorHandler(res, error, "change password error");
    }
};


// Soft delete user
export const softDeleteUser = async (req, res) => {
    try {
        const userId = req.user.userId;
        const result = await deleteUser(userId);

        return res.status(200).json(result);

    } catch (error) {
        return errorHandler(res, error, "failed to delete user");
    }
};