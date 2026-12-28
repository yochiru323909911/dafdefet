import express from "express";

import {
    register,
    addressSuggestions,
    verifyUserEmail,
    resendVerification,
    login,
    forgotPasswordController,
    resetPasswordController,
    getMeController
} from "./auth.controller.js";

import {
    registerSchema,
    loginSchema,
    verifyEmailSchema,
    resendVerificationSchema,
    forgotPasswordSchema,
    resetPasswordSchema,
} from "./auth.validation.js";

import { authMiddleware } from "../../middleware/auth.middleware.js";

import { validate } from "../../middleware/validate.middleware.js";

const router = express.Router()

router.post("/register", validate(registerSchema), register);

router.get("/address-suggestions", addressSuggestions);

router.post("/verify-email", validate(verifyEmailSchema), verifyUserEmail);

router.post("/resend-verification", validate(resendVerificationSchema), resendVerification);

router.post("/login", validate(loginSchema), login);

router.post("/forgot-password", validate(forgotPasswordSchema), forgotPasswordController);

router.post("/reset-password", validate(resetPasswordSchema), resetPasswordController);

router.get("/me", authMiddleware, getMeController);

export default router;
