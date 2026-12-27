
import express from "express";
import authMiddleware from "../../middleware/auth.middleware.js";
import adminMiddleware from "../../middleware/admin.middleware.js";

import {
    getAllUsersController,
    getAllBooksController,
    getAllReviewsController,
    getAllLoansController,
    getAllLoanRequestsController,
    removeBookController,
    blockUserController,
    unblockUserController,
    removeReviewController
} from "./admin.controller.js";

const router = express.Router();

// Admin only: view all users
router.get(
    "/users",
    authMiddleware,
    adminMiddleware,
    getAllUsersController
);

// Admin only: view all books
router.get(
    "/books",
    authMiddleware,
    adminMiddleware,
    getAllBooksController
);

// Admin only: view all reviews
router.get(
    "/reviews",
    authMiddleware,
    adminMiddleware,
    getAllReviewsController
);

// Admin only: view all loans
router.get(
    "/loans",
    authMiddleware,
    adminMiddleware,
    getAllLoansController
);

// Admin only: view all loan requests
router.get(
    "/loan-requests",
    authMiddleware,
    adminMiddleware,
    getAllLoanRequestsController
);

// Admin only: remove a book
router.delete(
    "/books/:bookId",
    authMiddleware,
    adminMiddleware,
    removeBookController
);

// Admin only: block a user
router.patch(
    "/users/:userId/block",
    authMiddleware,
    adminMiddleware,
    blockUserController
);

// Admin only: unblock a user
router.patch(
    "/users/:userId/unblock",
    authMiddleware,
    adminMiddleware,
    unblockUserController
);

// Admin only: remove a review
router.delete(
    "/reviews/:reviewId",
    authMiddleware,
    adminMiddleware,
    removeReviewController
);

export default router;
