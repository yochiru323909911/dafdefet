
import Review from "../../models/Review.js";
import Loan from "../../models/Loan.js";
import mongoose from "mongoose";
import BookCopy from "../../models/BookCopy.js";
import Book from "../../models/Book.js";
import User from "../../models/User.js";

// Recalculate the average rating after a review is created or deleted
export async function updateRatingForReview(review) {
    const filter = {
        type: review.type,
        isDeleted: false
    };

    let updateField;
    let Model;

    if (review.type === "BOOK") {
        filter.bookId = review.bookId;
        updateField = "rating";
        Model = Book;
    } else {
        filter.targetUserId = review.targetUserId;
        updateField = review.type === "LENDER"
            ? "lenderRating"
            : "borrowerRating";
        Model = User;
    }

    const result = await Review.aggregate([
        { $match: filter },
        {
            $group: {
                _id: null,
                averageRating: { $avg: "$rating" }
            }
        }
    ]);

    const averageRating = result.length > 0
        ? Number(result[0].averageRating.toFixed(2))
        : 0;

    const targetId = review.type === "BOOK"
        ? review.bookId
        : review.targetUserId;

    await Model.updateOne(
        { _id: targetId },
        { $set: { [updateField]: averageRating } }
    );
}

async function createReview(reviewData, userId) {

    // Validate review type
    if (!["BOOK", "LENDER", "BORROWER"].includes(reviewData.type)) {
        const error = new Error("Invalid review type");
        error.statusCode = 400;
        throw error;
    }

    // Validate rating
    if (
        !Number.isInteger(reviewData.rating) ||
        reviewData.rating < 1 ||
        reviewData.rating > 5
    ) {
        const error = new Error("Rating must be an integer between 1 and 5");
        error.statusCode = 400;
        throw error;
    }

    // Validate comment type
    if (
        reviewData.comment !== undefined &&
        typeof reviewData.comment !== "string"
    ) {
        const error = new Error("Comment must be a string");
        error.statusCode = 400;
        throw error;
    }

    // Validate comment length
    if (reviewData.comment && reviewData.comment.length > 1000) {
        const error = new Error("Comment cannot exceed 1000 characters");
        error.statusCode = 400;
        throw error;
    }

    // Validate loan ID
    if (!mongoose.isValidObjectId(reviewData.loanId)) {
        const error = new Error("Invalid loan ID");
        error.statusCode = 400;
        throw error;
    }

    // Find the loan
    const loan = await Loan.findById(reviewData.loanId);

    if (!loan) {
        const error = new Error("Loan not found");
        error.statusCode = 404;
        throw error;
    }

    // Check that borrower and lender exist
    if (!loan.borrowerId || !loan.lenderId) {
        const error = new Error("Loan is missing borrower or lender information");
        error.statusCode = 500;
        throw error;
    }

    // Reviews can only be created after the loan is returned
    if (loan.status !== "Returned") {
        const error = new Error("Review can only be created for returned loans");
        error.statusCode = 400;
        throw error;
    }

    // Only the borrower can review the book or lender
    if (
        (reviewData.type === "BOOK" || reviewData.type === "LENDER") &&
        loan.borrowerId.toString() !== userId.toString()
    ) {
        const error = new Error("Only the borrower can create this review");
        error.statusCode = 403;
        throw error;
    }

    // Only the lender can review the borrower
    if (
        reviewData.type === "BORROWER" &&
        loan.lenderId.toString() !== userId.toString()
    ) {
        const error = new Error("Only the lender can create this review");
        error.statusCode = 403;
        throw error;
    }

    // Check whether a review of this type already exists
    const existingReview = await Review.findOne({
        loanId: reviewData.loanId,
        type: reviewData.type
    });

    if (existingReview) {
        const error = new Error("Review of this type already exists for this loan");
        error.statusCode = 409;
        throw error;
    }

    // Determine the user being reviewed
    let targetUserId = null;

    if (reviewData.type === "LENDER") {
        targetUserId = loan.lenderId;
    }

    if (reviewData.type === "BORROWER") {
        targetUserId = loan.borrowerId;
    }

    // Prepare the review data
    const reviewDataToSave = {
        type: reviewData.type,
        authorId: userId,
        loanId: reviewData.loanId,
        rating: reviewData.rating,
        comment: reviewData.comment
    };

    // Add the book ID for BOOK reviews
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
        // Add the user ID for LENDER or BORROWER reviews
        reviewDataToSave.targetUserId = targetUserId;
    }

    // Save the review
    const review = await Review.create(reviewDataToSave);

    // Update the relevant average rating
    await updateRatingForReview(review);

    return review;
}

export default { createReview };
