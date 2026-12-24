
import express from "express";
import authMiddleware from "../../middleware/auth.middleware.js";

import {
    getMyNotificationsController,
    markAsReadController,
    hideNotificationController
} from "./notifications.controller.js";

const router = express.Router();

router.get("/", authMiddleware, getMyNotificationsController);

router.patch("/:id/read", authMiddleware, markAsReadController);

router.patch("/:id/hide", authMiddleware, hideNotificationController);

export default router;
