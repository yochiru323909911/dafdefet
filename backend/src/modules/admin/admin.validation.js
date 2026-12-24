import mongoose from "mongoose";

function validateBookId(bookId) {
    if (!mongoose.isValidObjectId(bookId)) {
        throw new Error("Invalid book id.");
    }
}

function validateUserId(userId) {
    if (!mongoose.isValidObjectId(userId)) {
        throw new Error("Invalid user id.");
    }
}

function validateReviewId(reviewId) {
    if (!mongoose.isValidObjectId(reviewId)) {
        throw new Error("Invalid review id.");
    }
}

export {
    validateBookId,
    validateUserId,
    validateReviewId
};