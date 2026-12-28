
import Book from "../../models/Book.js";
import AuditLog from "../../models/AuditLog.js";
import User from "../../models/User.js";
import Loan from "../../models/Loan.js";
import LoanRequest from "../../models/LoanRequest.js";
import Review from "../../models/Review.js";
import { updateRatingForReview } from "../reviews/reviews.service.js";

import {
    validateBookId,
    validateUserId,
    validateReviewId
} from "./admin.validation.js";

// Get all users for admin
async function getAllUsers() {
    return await User.find({})
        .select("-passwordHash")
        .sort({ createdAt: -1 });
}

// Get all books for admin
async function getAllBooks() {
    return await Book.find({})
        .populate("category")
        .populate("genre")
        .sort({ createdAt: -1 });
}

// Get all reviews for admin
async function getAllReviews() {
    return await Review.find({})
        .populate("authorId", "fullName email")
        .populate("targetUserId", "fullName email")
        .populate("bookId", "title author")
        .populate("loanId")
        .sort({ createdAt: -1 });
}

// Get all loans for admin
async function getAllLoans() {
    return await Loan.find({})
        .populate("borrowerId", "fullName email")
        .populate("lenderId", "fullName email")
        .populate({
            path: "bookCopyId",
            populate: {
                path: "bookId",
                select: "title author imageUrl"
            }
        });
}

// Get all loan requests for admin
async function getAllLoanRequests() {
    return await LoanRequest.find({})
        .populate("borrowerId", "fullName email")
        .populate({
            path: "bookCopyId",
            populate: [
                {
                    path: "bookId",
                    select: "title author imageUrl"
                },
                {
                    path: "OwnerId",
                    select: "fullName email"
                }
            ]
        })
        .sort({ requestedAt: -1 });
}

// Remove a book
async function removeBook(bookId, adminId) {
    validateBookId(bookId);

    const book = await Book.findOne({
        _id: bookId,
        isDeleted: false
    });

    if (!book) {
        throw new Error("Book not found or already removed.");
    }

    book.isDeleted = true;
    await book.save();

    await AuditLog.create({
        adminId,
        action: "BOOK_REMOVED",
        targetId: book._id,
        targetModel: "Book",
        details: `Book "${book.title}" was removed by admin.`
    });

    return {
        message: "Book removed successfully."
    };
}

// Block a user
async function blockUser(userId, adminId) {
    validateUserId(userId);

    const user = await User.findOne({
        _id: userId,
        isDeleted: false
    });

    if (!user) {
        throw new Error("User not found.");
    }

    if (user.role === "admin") {
        throw new Error("Cannot block an admin.");
    }

    if (user.isBlocked) {
        throw new Error("User is already blocked.");
    }

    user.isBlocked = true;
    await user.save();

    await AuditLog.create({
        adminId,
        action: "USER_BLOCKED",
        targetId: user._id,
        targetModel: "User",
        details: "User was blocked manually by admin."
    });

    return {
        message: "User blocked successfully."
    };
}

// Unblock a user
async function unblockUser(userId, adminId) {
    validateUserId(userId);

    const user = await User.findOne({
        _id: userId,
        isDeleted: false
    });

    if (!user) {
        throw new Error("User not found.");
    }

    if (!user.isBlocked) {
        throw new Error("User is not blocked.");
    }

    const overdueLoans = await Loan.find({
        borrowerId: user._id,
        status: "Active",
        dueDate: { $lt: new Date() }
    }).select("_id");

    user.adminUnblockedLoanIds = [
        ...new Set([
            ...(user.adminUnblockedLoanIds || []).map(id => id.toString()),
            ...overdueLoans.map(loan => loan._id.toString())
        ])
    ];

    user.isBlocked = false;
    await user.save();

    await AuditLog.create({
        adminId,
        action: "USER_UNBLOCKED",
        targetId: user._id,
        targetModel: "User",
        details: "User was unblocked manually by admin."
    });

    return {
        message: "User unblocked successfully."
    };
}

// Remove a review
async function removeReview(reviewId, adminId) {
    validateReviewId(reviewId);

    const review = await Review.findOne({
        _id: reviewId,
        isDeleted: false
    });

    if (!review) {
        throw new Error("Review not found.");
    }

    // Soft-delete the review
    review.isDeleted = true;
    await review.save();

    // Recalculate the average rating without the deleted review
    await updateRatingForReview(review);

    await AuditLog.create({
        adminId,
        action: "REVIEW_REMOVED",
        targetId: review._id,
        targetModel: "Review",
        details: "Review was removed manually by admin."
    });

    return {
        message: "Review removed successfully."
    };
}

export {
    getAllUsers,
    getAllBooks,
    getAllReviews,
    getAllLoans,
    getAllLoanRequests,
    removeBook,
    blockUser,
    unblockUser,
    removeReview
};
