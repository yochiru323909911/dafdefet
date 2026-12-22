import express from "express";
import {authMiddleware} from "../../middleware/auth.middleware.js";
import { changePassword, getProfile, softDeleteUser, updateProfile } from "./users.controller.js";
import {validate} from "../../middleware/validate.middleware.js";
import { changePasswordSchema, updateProfileSchema } from "./users.validation.js";


const router=express.Router()

router.get("/profile", authMiddleware,  getProfile)
router.patch("/profile", authMiddleware, validate(updateProfileSchema), updateProfile)
router.patch("/change-password", authMiddleware, validate(changePasswordSchema), changePassword)
router.delete("/account", authMiddleware, softDeleteUser)

export default router