
import {
    getAllUsers,
    getAllBooks,
    getAllReviews,
    getAllLoans,
    getAllLoanRequests,
    removeBook,
    blockUser,
    unblockUser,
    removeReview
} from "./admin.service.js";

async function getAllUsersController(req, res) {
    try {
        const users = await getAllUsers();
        return res.status(200).json(users);
    } catch (error) {
        console.error("Failed to get users:", error);
        return res.status(500).json({
            message: "Failed to get users."
        });
    }
}

async function getAllBooksController(req, res) {
    try {
        const books = await getAllBooks();
        return res.status(200).json(books);
    } catch (error) {
        console.error("Failed to get books:", error);
        return res.status(500).json({
            message: "Failed to get books."
        });
    }
}

async function getAllReviewsController(req, res) {
    try {
        const reviews = await getAllReviews();
        return res.status(200).json(reviews);
    } catch (error) {
        console.error("Failed to get reviews:", error);
        return res.status(500).json({
            message: "Failed to get reviews."
        });
    }
}

async function getAllLoansController(req, res) {
    try {
        const loans = await getAllLoans();
        return res.status(200).json(loans);
    } catch (error) {
        console.error("Failed to get loans:", error);
        return res.status(500).json({
            message: "Failed to get loans."
        });
    }
}

async function getAllLoanRequestsController(req, res) {
    try {
        const requests = await getAllLoanRequests();
        return res.status(200).json(requests);
    } catch (error) {
        console.error("Failed to get loan requests:", error);
        return res.status(500).json({
            message: "Failed to get loan requests."
        });
    }
}

async function removeBookController(req, res) {
    try {
        const result = await removeBook(
            req.params.bookId,
            req.user.userId
        );

        return res.status(200).json(result);
    } catch (error) {
        const statusCode = error.message === "Invalid book id."
            ? 400
            : error.message === "Book not found or already removed."
                ? 404
                : 500;

        return res.status(statusCode).json({
            message: error.message
        });
    }
}

async function blockUserController(req, res) {
    try {
        const result = await blockUser(
            req.params.userId,
            req.user.userId
        );

        return res.status(200).json(result);
    } catch (error) {
        const statusCode = error.message === "Invalid user id."
            ? 400
            : error.message === "User not found."
                ? 404
                : error.message === "User is already blocked." ||
                  error.message === "Cannot block an admin."
                    ? 400
                    : 500;

        return res.status(statusCode).json({
            message: error.message
        });
    }
}

async function unblockUserController(req, res) {
    try {
        const result = await unblockUser(
            req.params.userId,
            req.user.userId
        );

        return res.status(200).json(result);
    } catch (error) {
        const statusCode = error.message === "Invalid user id."
            ? 400
            : error.message === "User not found."
                ? 404
                : error.message === "User is not blocked."
                    ? 400
                    : 500;

        return res.status(statusCode).json({
            message: error.message
        });
    }
}

async function removeReviewController(req, res) {
    try {
        const result = await removeReview(
            req.params.reviewId,
            req.user.userId
        );

        return res.status(200).json(result);
    } catch (error) {
        console.error("Failed to remove review:", error);

        let statusCode = 500;

        if (error.message === "Invalid review id.") {
            statusCode = 400;
        } else if (error.message === "Review not found.") {
            statusCode = 404;
        }

        return res.status(statusCode).json({
            message: error.message || "Failed to remove review."
        });
    }
}

export {
    getAllUsersController,
    getAllBooksController,
    getAllReviewsController,
    getAllLoansController,
    getAllLoanRequestsController,
    removeBookController,
    blockUserController,
    unblockUserController,
    removeReviewController
};
