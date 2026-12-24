
import { beforeEach, describe, expect, it, vi } from "vitest";

const serviceMocks = vi.hoisted(() => ({
    getAllUsers: vi.fn(),
    getAllBooks: vi.fn(),
    getAllReviews: vi.fn(),
    getAllLoans: vi.fn(),
    getAllLoanRequests: vi.fn(),
    removeBook: vi.fn(),
    blockUser: vi.fn(),
    unblockUser: vi.fn(),
    removeReview: vi.fn()
}));

vi.mock("../../src/modules/admin/admin.service.js", () => serviceMocks);

const {
    getAllUsersController,
    getAllBooksController,
    getAllReviewsController,
    getAllLoansController,
    getAllLoanRequestsController,
    removeBookController,
    blockUserController,
    unblockUserController,
    removeReviewController
} = await import("../../src/modules/admin/admin.controller.js");

function createResponse() {
    return {
        status: vi.fn().mockReturnThis(),
        json: vi.fn().mockReturnThis()
    };
}

describe("admin controller", () => {
    beforeEach(() => {
        vi.clearAllMocks();
    });

    // Get all users

    it("gets all users successfully", async () => {
        const users = [{ fullName: "Test User" }];
        const response = createResponse();

        serviceMocks.getAllUsers.mockResolvedValue(users);

        await getAllUsersController({}, response);

        expect(response.status).toHaveBeenCalledWith(200);
        expect(response.json).toHaveBeenCalledWith(users);
    });

    it("returns 500 when getting users fails", async () => {
        const response = createResponse();

        serviceMocks.getAllUsers.mockRejectedValue(new Error("Database error"));

        await getAllUsersController({}, response);

        expect(response.status).toHaveBeenCalledWith(500);
        expect(response.json).toHaveBeenCalledWith({
            message: "Failed to get users."
        });
    });

    // Get all books

    it("gets all books successfully", async () => {
        const books = [{ title: "Test Book" }];
        const response = createResponse();

        serviceMocks.getAllBooks.mockResolvedValue(books);

        await getAllBooksController({}, response);

        expect(response.status).toHaveBeenCalledWith(200);
        expect(response.json).toHaveBeenCalledWith(books);
    });

    it("returns 500 when getting books fails", async () => {
        const response = createResponse();

        serviceMocks.getAllBooks.mockRejectedValue(new Error("Database error"));

        await getAllBooksController({}, response);

        expect(response.status).toHaveBeenCalledWith(500);
        expect(response.json).toHaveBeenCalledWith({
            message: "Failed to get books."
        });
    });

    // Get all reviews

    it("gets all reviews successfully", async () => {
        const reviews = [{ rating: 5 }];
        const response = createResponse();

        serviceMocks.getAllReviews.mockResolvedValue(reviews);

        await getAllReviewsController({}, response);

        expect(response.status).toHaveBeenCalledWith(200);
        expect(response.json).toHaveBeenCalledWith(reviews);
    });

    it("returns 500 when getting reviews fails", async () => {
        const response = createResponse();

        serviceMocks.getAllReviews.mockRejectedValue(new Error("Database error"));

        await getAllReviewsController({}, response);

        expect(response.status).toHaveBeenCalledWith(500);
        expect(response.json).toHaveBeenCalledWith({
            message: "Failed to get reviews."
        });
    });

    // Get all loans

    it("gets all loans successfully", async () => {
        const loans = [{ status: "Active" }];
        const response = createResponse();

        serviceMocks.getAllLoans.mockResolvedValue(loans);

        await getAllLoansController({}, response);

        expect(response.status).toHaveBeenCalledWith(200);
        expect(response.json).toHaveBeenCalledWith(loans);
    });

    it("returns 500 when getting loans fails", async () => {
        const response = createResponse();

        serviceMocks.getAllLoans.mockRejectedValue(new Error("Database error"));

        await getAllLoansController({}, response);

        expect(response.status).toHaveBeenCalledWith(500);
        expect(response.json).toHaveBeenCalledWith({
            message: "Failed to get loans."
        });
    });

    // Get all loan requests

    it("gets all loan requests successfully", async () => {
        const requests = [{ status: "Pending" }];
        const response = createResponse();

        serviceMocks.getAllLoanRequests.mockResolvedValue(requests);

        await getAllLoanRequestsController({}, response);

        expect(response.status).toHaveBeenCalledWith(200);
        expect(response.json).toHaveBeenCalledWith(requests);
    });

    it("returns 500 when getting loan requests fails", async () => {
        const response = createResponse();

        serviceMocks.getAllLoanRequests.mockRejectedValue(
            new Error("Database error")
        );

        await getAllLoanRequestsController({}, response);

        expect(response.status).toHaveBeenCalledWith(500);
        expect(response.json).toHaveBeenCalledWith({
            message: "Failed to get loan requests."
        });
    });

    // Remove book

    it("removes a book successfully", async () => {
        const request = {
            params: { bookId: "book-id" },
            user: { userId: "admin-id" }
        };
        const response = createResponse();
        const result = { message: "Book removed successfully." };

        serviceMocks.removeBook.mockResolvedValue(result);

        await removeBookController(request, response);

        expect(serviceMocks.removeBook).toHaveBeenCalledWith(
            "book-id",
            "admin-id"
        );
        expect(response.status).toHaveBeenCalledWith(200);
        expect(response.json).toHaveBeenCalledWith(result);
    });

    it("returns 400 when book ID is invalid", async () => {
        const request = {
            params: { bookId: "invalid-id" },
            user: { userId: "admin-id" }
        };
        const response = createResponse();

        serviceMocks.removeBook.mockRejectedValue(
            new Error("Invalid book id.")
        );

        await removeBookController(request, response);

        expect(response.status).toHaveBeenCalledWith(400);
        expect(response.json).toHaveBeenCalledWith({
            message: "Invalid book id."
        });
    });

    it("returns 404 when book is not found", async () => {
        const request = {
            params: { bookId: "book-id" },
            user: { userId: "admin-id" }
        };
        const response = createResponse();

        serviceMocks.removeBook.mockRejectedValue(
            new Error("Book not found or already removed.")
        );

        await removeBookController(request, response);

        expect(response.status).toHaveBeenCalledWith(404);
    });

    // Block user

    it("blocks a user successfully", async () => {
        const request = {
            params: { userId: "user-id" },
            user: { userId: "admin-id" }
        };
        const response = createResponse();
        const result = { message: "User blocked successfully." };

        serviceMocks.blockUser.mockResolvedValue(result);

        await blockUserController(request, response);

        expect(serviceMocks.blockUser).toHaveBeenCalledWith(
            "user-id",
            "admin-id"
        );
        expect(response.status).toHaveBeenCalledWith(200);
        expect(response.json).toHaveBeenCalledWith(result);
    });

    it("returns 400 when trying to block an admin", async () => {
        const request = {
            params: { userId: "user-id" },
            user: { userId: "admin-id" }
        };
        const response = createResponse();

        serviceMocks.blockUser.mockRejectedValue(
            new Error("Cannot block an admin.")
        );

        await blockUserController(request, response);

        expect(response.status).toHaveBeenCalledWith(400);
    });

    it("returns 404 when user is not found", async () => {
        const request = {
            params: { userId: "user-id" },
            user: { userId: "admin-id" }
        };
        const response = createResponse();

        serviceMocks.blockUser.mockRejectedValue(
            new Error("User not found.")
        );

        await blockUserController(request, response);

        expect(response.status).toHaveBeenCalledWith(404);
    });

    // Unblock user

    it("unblocks a user successfully", async () => {
        const request = {
            params: { userId: "user-id" },
            user: { userId: "admin-id" }
        };
        const response = createResponse();
        const result = { message: "User unblocked successfully." };

        serviceMocks.unblockUser.mockResolvedValue(result);

        await unblockUserController(request, response);

        expect(serviceMocks.unblockUser).toHaveBeenCalledWith(
            "user-id",
            "admin-id"
        );
        expect(response.status).toHaveBeenCalledWith(200);
        expect(response.json).toHaveBeenCalledWith(result);
    });

    it("returns 400 when user is not blocked", async () => {
        const request = {
            params: { userId: "user-id" },
            user: { userId: "admin-id" }
        };
        const response = createResponse();

        serviceMocks.unblockUser.mockRejectedValue(
            new Error("User is not blocked.")
        );

        await unblockUserController(request, response);

        expect(response.status).toHaveBeenCalledWith(400);
    });

    // Remove review

    it("removes a review successfully", async () => {
        const request = {
            params: { reviewId: "review-id" },
            user: { userId: "admin-id" }
        };
        const response = createResponse();
        const result = { message: "Review removed successfully." };

        serviceMocks.removeReview.mockResolvedValue(result);

        await removeReviewController(request, response);

        expect(serviceMocks.removeReview).toHaveBeenCalledWith(
            "review-id",
            "admin-id"
        );
        expect(response.status).toHaveBeenCalledWith(200);
        expect(response.json).toHaveBeenCalledWith(result);
    });

    it("returns 400 when review ID is invalid", async () => {
        const request = {
            params: { reviewId: "invalid-id" },
            user: { userId: "admin-id" }
        };
        const response = createResponse();

        serviceMocks.removeReview.mockRejectedValue(
            new Error("Invalid review id.")
        );

        await removeReviewController(request, response);

        expect(response.status).toHaveBeenCalledWith(400);
    });

    it("returns 404 when review is not found", async () => {
        const request = {
            params: { reviewId: "review-id" },
            user: { userId: "admin-id" }
        };
        const response = createResponse();

        serviceMocks.removeReview.mockRejectedValue(
            new Error("Review not found.")
        );

        await removeReviewController(request, response);

        expect(response.status).toHaveBeenCalledWith(404);
    });
});
