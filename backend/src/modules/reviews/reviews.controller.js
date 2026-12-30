
import reviewsService from "./reviews.service.js";

async function createReviewHandler(request, response) {
    try {
        const review = await reviewsService.createReview(
            request.body,
            request.user.userId
        );

        return response.status(201).json(review);

    } catch (error) {
        console.error("Failed to create review:", error);

        return response.status(error.statusCode || 500).json({
            message: error.message || "Failed to create review."
        });
    }
}

// Get reviews for a specific book
async function getBookReviewsHandler(request, response) {
    try {
        const reviews = await reviewsService.getBookReviews(
            request.params.bookId
        );

        return response.status(200).json(reviews);

    } catch (error) {
        console.error("Failed to fetch book reviews:", error);

        return response.status(error.statusCode || 500).json({
            message: error.message || "Failed to fetch book reviews."
        });
    }
}

// Get reviews for a specific user
async function getUserReviewsHandler(request, response) {
    try {
        const reviews = await reviewsService.getUserReviews(
            request.params.userId,
            request.query.type
        );

        return response.status(200).json(reviews);

    } catch (error) {
        console.error("Failed to fetch user reviews:", error);

        return response.status(error.statusCode || 500).json({
            message: error.message || "Failed to fetch user reviews."
        });
    }
}

export {
    createReviewHandler,
    getBookReviewsHandler,
    getUserReviewsHandler
};
