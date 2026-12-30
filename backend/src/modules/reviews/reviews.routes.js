
import { Router } from "express";
import {
    createReviewHandler,
    getBookReviewsHandler,
    getUserReviewsHandler
} from "./reviews.controller.js";

import validate from "../../middleware/validate.middleware.js";

import {
    createReviewSchema,
    bookReviewsParamsSchema,
    userReviewsParamsSchema,
    userReviewsQuerySchema
} from "./reviews.validation.js";

import { authMiddleware } from "../../middleware/auth.middleware.js";

const router = Router();

// Get reviews for a book - public access
router.get(
    "/book/:bookId",
    validate(bookReviewsParamsSchema, "params"),
    getBookReviewsHandler
);

// Get reviews for a user - public access
router.get(
    "/user/:userId",
    validate(userReviewsParamsSchema, "params"),
    validate(userReviewsQuerySchema, "query"),
    getUserReviewsHandler
);

// Create a review - authenticated users only
router.post(
    "/",
    authMiddleware,
    validate(createReviewSchema),
    createReviewHandler
);

export default router;
