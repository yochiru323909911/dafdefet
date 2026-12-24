import { Router } from "express";
import { createReviewHandler } from "./reviews.controller.js";
import validate from "../../middleware/validate.middleware.js";
import { createReviewSchema } from "./reviews.validation.js";
import { authMiddleware } from "../../middleware/auth.middleware.js";

const router = Router();

router.post(
    "/",
    authMiddleware,
    validate(createReviewSchema),
    createReviewHandler
);

export default router;