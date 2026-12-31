import express from "express";

import { authMiddleware } from "../../middleware/auth.middleware.js";
import { validate } from "../../middleware/validate.middleware.js";

import {
    changePassword,
    getProfile,
    getPublicProfile,
    softDeleteUser,
    updateProfile
} from "./users.controller.js";

import {
    changePasswordSchema,
    publicUserProfileParamsSchema,
    updateProfileSchema
} from "./users.validation.js";


const router = express.Router();

// Personal profile
router.get("/profile", authMiddleware, getProfile);

// Public profile of another user
router.get(
    "/:userId/public-profile",
    authMiddleware,
    validate(publicUserProfileParamsSchema, "params"),
    getPublicProfile
);

// Update personal profile
router.patch(
    "/profile",
    authMiddleware,
    validate(updateProfileSchema),
    updateProfile
);

// Change password
router.patch(
    "/change-password",
    authMiddleware,
    validate(changePasswordSchema),
    changePassword
);

// Delete account
router.delete("/account", authMiddleware, softDeleteUser);

export default router;