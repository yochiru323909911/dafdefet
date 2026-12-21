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

export { createReviewHandler };