
import Review from "../../models/Review.js";
import Loan from "../../models/Loan.js";
import mongoose from "mongoose";
import BookCopy from "../../models/BookCopy.js";
import Book from "../../models/Book.js";
import User from "../../models/User.js";

// Recalculate the average rating and count after a review is created or deleted
export async function updateRatingForReview(review) {
    const filter = {
        type: review.type,
        isDeleted: false
    };

    let updateFields = {};
    let Model;

    if (review.type === "BOOK") {
        filter.bookId = review.bookId;
        updateFields = {
            rating: 0,
            ratingCount: 0
        };
        Model = Book;
    } else {
        filter.targetUserId = review.targetUserId;
        updateFields = {
            [review.type === "LENDER" ? "lenderRating" : "borrowerRating"]: 0
        };
        Model = User;
    }

    const result = await Review.aggregate([
        { $match: filter },
        {
            $group: {
                _id: null,
                averageRating: { $avg: "$rating" },
                ratingCount: { $sum: 1 }
            }
        }
    ]);

    if (result.length > 0) {
        const averageRating = Number(result[0].averageRating.toFixed(2));

        if (review.type === "BOOK") {
            updateFields.rating = averageRating;
            updateFields.ratingCount = result[0].ratingCount;
        } else {
            const ratingField = review.type === "LENDER"
                ? "lenderRating"
                : "borrowerRating";

            updateFields[ratingField] = averageRating;
        }
    }

    const targetId = review.type === "BOOK"
        ? review.bookId
        : review.targetUserId;

    await Model.updateOne(
        { _id: targetId },
        { $set: updateFields }
    );
}

async function createReview(reviewData, userId) {

    if (!["BOOK", "LENDER", "BORROWER"].includes(reviewData.type)) {
        const error = new Error("Invalid review type");
        error.statusCode = 400;
        throw error;
    }

    if (
        !Number.isInteger(reviewData.rating) ||
        reviewData.rating < 1 ||
        reviewData.rating > 5
    ) {
        const error = new Error("Rating must be an integer between 1 and 5");
        error.statusCode = 400;
        throw error;
    }

    if (
        reviewData.comment !== undefined &&
        typeof reviewData.comment !== "string"
    ) {
        const error = new Error("Comment must be a string");
        error.statusCode = 400;
        throw error;
    }

    if (reviewData.comment && reviewData.comment.length > 1000) {
        const error = new Error("Comment cannot exceed 1000 characters");
        error.statusCode = 400;
        throw error;
    }

    if (!mongoose.isValidObjectId(reviewData.loanId)) {
        const error = new Error("Invalid loan ID");
        error.statusCode = 400;
        throw error;
    }

    const loan = await Loan.findById(reviewData.loanId);

    if (!loan) {
        const error = new Error("Loan not found");
        error.statusCode = 404;
        throw error;
    }

    if (!loan.borrowerId || !loan.lenderId) {
        const error = new Error("Loan is missing borrower or lender information");
        error.statusCode = 500;
        throw error;
    }

    if (loan.status !== "Returned") {
        const error = new Error("Review can only be created for returned loans");
        error.statusCode = 400;
        throw error;
    }

    if (
        (reviewData.type === "BOOK" || reviewData.type === "LENDER") &&
        loan.borrowerId.toString() !== userId.toString()
    ) {
        const error = new Error("Only the borrower can create this review");
        error.statusCode = 403;
        throw error;
    }

    if (
        reviewData.type === "BORROWER" &&
        loan.lenderId.toString() !== userId.toString()
    ) {
        const error = new Error("Only the lender can create this review");
        error.statusCode = 403;
        throw error;
    }

    const existingReview = await Review.findOne({
        loanId: reviewData.loanId,
        type: reviewData.type,
        isDeleted: false
    });

    if (existingReview) {
        const error = new Error("Review of this type already exists for this loan");
        error.statusCode = 409;
        throw error;
    }

    let targetUserId = null;

    if (reviewData.type === "LENDER") {
        targetUserId = loan.lenderId;
    }

    if (reviewData.type === "BORROWER") {
        targetUserId = loan.borrowerId;
    }

    const reviewDataToSave = {
        type: reviewData.type,
        authorId: userId,
        loanId: reviewData.loanId,
        rating: reviewData.rating,
        comment: reviewData.comment
    };

    if (reviewData.type === "BOOK") {

        if (!mongoose.isValidObjectId(loan.bookCopyId)) {
            const error = new Error("Invalid book copy ID");
            error.statusCode = 500;
            throw error;
        }

        const bookCopy = await BookCopy.findById(loan.bookCopyId);

        if (!bookCopy) {
            const error = new Error("Book copy not found");
            error.statusCode = 500;
            throw error;
        }

        reviewDataToSave.bookId = bookCopy.bookId;

    } else {
        reviewDataToSave.targetUserId = targetUserId;
    }

    const review = await Review.create(reviewDataToSave);

    await updateRatingForReview(review);

    return review;
}

// Get active reviews for a specific book
async function getBookReviews(bookId) {
    if (!mongoose.isValidObjectId(bookId)) {
        const error = new Error("Invalid book ID");
        error.statusCode = 400;
        throw error;
    }

    return Review.find({
        bookId,
        type: "BOOK",
        isDeleted: false
    })
        .populate("authorId", "fullName profileImage")
        .sort({ createdAt: -1 });
}

// Get active reviews for a specific user and role
async function getUserReviews(userId, type) {
    if (!mongoose.isValidObjectId(userId)) {
        const error = new Error("Invalid user ID");
        error.statusCode = 400;
        throw error;
    }

    if (!["LENDER", "BORROWER"].includes(type)) {
        const error = new Error("Invalid user review type");
        error.statusCode = 400;
        throw error;
    }

    return Review.find({
        targetUserId: userId,
        type,
        isDeleted: false
    })
        .populate("authorId", "fullName profileImage")
        .sort({ createdAt: -1 });
}

// Get active reviews written by a specific user
async function getMyReviews(userId) {
    if (!mongoose.isValidObjectId(userId)) {
        const error = new Error("Invalid user ID");
        error.statusCode = 400;
        throw error;
    }

    return Review.find({
        authorId: userId,
        isDeleted: false
    })
        .populate("bookId", "title author imageUrl")
        .populate("targetUserId", "fullName profileImage")
        .sort({ createdAt: -1 });
}

export {
    createReview,
    getBookReviews,
    getUserReviews,
    getMyReviews
};

export default {
    createReview,
    getBookReviews,
    getUserReviews,
    getMyReviews
};
