
import { beforeEach, describe, expect, it, vi } from "vitest";

const mocks = vi.hoisted(() => ({
    isValidObjectId: vi.fn(),

    bookFindOne: vi.fn(),
    bookFind: vi.fn(),

    userFindOne: vi.fn(),
    userFind: vi.fn(),

    loanFind: vi.fn(),
    loanRequestFind: vi.fn(),

    reviewFindOne: vi.fn(),
    reviewFind: vi.fn(),

    auditLogCreate: vi.fn(),
    updateRatingForReview: vi.fn()
}));

vi.mock("mongoose", () => ({
    default: {
        isValidObjectId: mocks.isValidObjectId
    }
}));

vi.mock("../../src/models/Book.js", () => ({
    default: {
        findOne: mocks.bookFindOne,
        find: mocks.bookFind
    }
}));

vi.mock("../../src/models/User.js", () => ({
    default: {
        findOne: mocks.userFindOne,
        find: mocks.userFind
    }
}));

vi.mock("../../src/models/Loan.js", () => ({
    default: {
        find: mocks.loanFind
    }
}));

vi.mock("../../src/models/LoanRequest.js", () => ({
    default: {
        find: mocks.loanRequestFind
    }
}));

vi.mock("../../src/models/Review.js", () => ({
    default: {
        findOne: mocks.reviewFindOne,
        find: mocks.reviewFind
    }
}));

vi.mock("../../src/models/AuditLog.js", () => ({
    default: {
        create: mocks.auditLogCreate
    }
}));

vi.mock("../../src/modules/reviews/reviews.service.js", () => ({
    updateRatingForReview: mocks.updateRatingForReview
}));

const {
    getAllUsers,
    getAllBooks,
    getAllReviews,
    getAllLoans,
    getAllLoanRequests,
    removeBook,
    blockUser,
    unblockUser,
    removeReview
} = await import("../../src/modules/admin/admin.service.js");

// Creates a mock Mongoose query that supports chaining.
function createQuery(result) {
    const query = {
        select: vi.fn(() => query),
        populate: vi.fn(() => query),
        sort: vi.fn(() => query),

        then: (resolve, reject) =>
            Promise.resolve(result).then(resolve, reject)
    };

    return query;
}

describe("admin service", () => {
    beforeEach(() => {
        vi.clearAllMocks();

        mocks.isValidObjectId.mockReturnValue(true);
        mocks.auditLogCreate.mockResolvedValue({});
        mocks.updateRatingForReview.mockResolvedValue(undefined);
    });

    // Get all users tests

    it("gets all users without password hashes", async () => {
        const users = [{ _id: "user-1", fullName: "Test User" }];
        const query = createQuery(users);

        mocks.userFind.mockReturnValue(query);

        const result = await getAllUsers();

        expect(mocks.userFind).toHaveBeenCalledWith({});
        expect(query.select).toHaveBeenCalledWith("-passwordHash");
        expect(query.sort).toHaveBeenCalledWith({ createdAt: -1 });
        expect(result).toEqual(users);
    });

    // Get all books tests

    it("gets all books with category and genre", async () => {
        const books = [{ _id: "book-1", title: "Test Book" }];
        const query = createQuery(books);

        mocks.bookFind.mockReturnValue(query);

        const result = await getAllBooks();

        expect(mocks.bookFind).toHaveBeenCalledWith({});
        expect(query.populate).toHaveBeenCalledWith("category");
        expect(query.populate).toHaveBeenCalledWith("genre");
        expect(query.sort).toHaveBeenCalledWith({ createdAt: -1 });
        expect(result).toEqual(books);
    });

    // Get all reviews tests

    it("gets all reviews with their related information", async () => {
        const reviews = [{ _id: "review-1", rating: 5 }];
        const query = createQuery(reviews);

        mocks.reviewFind.mockReturnValue(query);

        const result = await getAllReviews();

        expect(mocks.reviewFind).toHaveBeenCalledWith({});
        expect(query.populate).toHaveBeenCalledWith(
            "authorId",
            "fullName email"
        );
        expect(query.populate).toHaveBeenCalledWith(
            "targetUserId",
            "fullName email"
        );
        expect(query.populate).toHaveBeenCalledWith(
            "bookId",
            "title author"
        );
        expect(query.populate).toHaveBeenCalledWith("loanId");
        expect(query.sort).toHaveBeenCalledWith({ createdAt: -1 });
        expect(result).toEqual(reviews);
    });

    // Get all loans tests

    it("gets all loans with borrower, lender and book information", async () => {
        const loans = [{ _id: "loan-1" }];
        const query = createQuery(loans);

        mocks.loanFind.mockReturnValue(query);

        const result = await getAllLoans();

        expect(mocks.loanFind).toHaveBeenCalledWith({});
        expect(query.populate).toHaveBeenCalledWith(
            "borrowerId",
            "fullName email"
        );
        expect(query.populate).toHaveBeenCalledWith(
            "lenderId",
            "fullName email"
        );
        expect(query.populate).toHaveBeenCalledWith({
            path: "bookCopyId",
            populate: {
                path: "bookId",
                select: "title author imageUrl"
            }
        });
        expect(result).toEqual(loans);
    });

    // Get all loan requests tests

    it("gets all loan requests with borrower, book and owner information", async () => {
        const requests = [{ _id: "request-1" }];
        const query = createQuery(requests);

        mocks.loanRequestFind.mockReturnValue(query);

        const result = await getAllLoanRequests();

        expect(mocks.loanRequestFind).toHaveBeenCalledWith({});
        expect(query.populate).toHaveBeenCalledWith(
            "borrowerId",
            "fullName email"
        );
        expect(query.populate).toHaveBeenCalledWith({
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
        });
        expect(query.sort).toHaveBeenCalledWith({ requestedAt: -1 });
        expect(result).toEqual(requests);
    });

    // Remove book tests

    it("removes a book successfully", async () => {
        const book = {
            _id: "book-id",
            title: "Test Book",
            isDeleted: false,
            save: vi.fn().mockResolvedValue(true)
        };

        mocks.bookFindOne.mockResolvedValue(book);

        const result = await removeBook("book-id", "admin-id");

        expect(book.isDeleted).toBe(true);
        expect(book.save).toHaveBeenCalled();

        expect(mocks.auditLogCreate).toHaveBeenCalledWith(
            expect.objectContaining({
                adminId: "admin-id",
                action: "BOOK_REMOVED",
                targetId: "book-id",
                targetModel: "Book"
            })
        );

        expect(result.message).toBe("Book removed successfully.");
    });

    it("does not remove a book that does not exist", async () => {
        mocks.bookFindOne.mockResolvedValue(null);

        await expect(
            removeBook("book-id", "admin-id")
        ).rejects.toThrow("Book not found or already removed.");
    });

    it("does not remove a book with an invalid ID", async () => {
        mocks.isValidObjectId.mockReturnValue(false);

        await expect(
            removeBook("invalid-id", "admin-id")
        ).rejects.toThrow("Invalid book id.");

        expect(mocks.bookFindOne).not.toHaveBeenCalled();
    });

    // Block user tests

    it("blocks a user successfully", async () => {
        const user = {
            _id: "user-id",
            role: "user",
            isBlocked: false,
            save: vi.fn().mockResolvedValue(true)
        };

        mocks.userFindOne.mockResolvedValue(user);

        const result = await blockUser("user-id", "admin-id");

        expect(user.isBlocked).toBe(true);
        expect(user.save).toHaveBeenCalled();

        expect(mocks.auditLogCreate).toHaveBeenCalledWith(
            expect.objectContaining({
                adminId: "admin-id",
                action: "USER_BLOCKED",
                targetId: "user-id",
                targetModel: "User"
            })
        );

        expect(result.message).toBe("User blocked successfully.");
    });

    it("does not block an admin", async () => {
        mocks.userFindOne.mockResolvedValue({
            _id: "admin-user-id",
            role: "admin",
            isBlocked: false
        });

        await expect(
            blockUser("admin-user-id", "another-admin-id")
        ).rejects.toThrow("Cannot block an admin.");
    });

    it("does not block an already blocked user", async () => {
        mocks.userFindOne.mockResolvedValue({
            _id: "user-id",
            role: "user",
            isBlocked: true
        });

        await expect(
            blockUser("user-id", "admin-id")
        ).rejects.toThrow("User is already blocked.");
    });

    // Unblock user tests

    it("unblocks a user and saves existing overdue loan IDs", async () => {
        const user = {
            _id: "user-id",
            isBlocked: true,
            adminUnblockedLoanIds: [],
            save: vi.fn().mockResolvedValue(true)
        };

        const overdueLoans = [
            { _id: "loan-1" },
            { _id: "loan-2" }
        ];

        mocks.userFindOne.mockResolvedValue(user);

        mocks.loanFind.mockReturnValue({
            select: vi.fn().mockResolvedValue(overdueLoans)
        });

        const result = await unblockUser("user-id", "admin-id");

        expect(user.isBlocked).toBe(false);
        expect(user.adminUnblockedLoanIds).toEqual([
            "loan-1",
            "loan-2"
        ]);

        expect(user.save).toHaveBeenCalled();

        expect(mocks.auditLogCreate).toHaveBeenCalledWith(
            expect.objectContaining({
                adminId: "admin-id",
                action: "USER_UNBLOCKED",
                targetId: "user-id",
                targetModel: "User"
            })
        );

        expect(result.message).toBe("User unblocked successfully.");
    });

    it("does not unblock a user who is not blocked", async () => {
        mocks.userFindOne.mockResolvedValue({
            _id: "user-id",
            isBlocked: false
        });

        await expect(
            unblockUser("user-id", "admin-id")
        ).rejects.toThrow("User is not blocked.");
    });

    // Remove review tests

    it("removes a review successfully and updates its rating", async () => {
        const review = {
            _id: "review-id",
            isDeleted: false,
            save: vi.fn().mockResolvedValue(true)
        };

        mocks.reviewFindOne.mockResolvedValue(review);

        const result = await removeReview("review-id", "admin-id");

        expect(review.isDeleted).toBe(true);
        expect(review.save).toHaveBeenCalled();

        expect(mocks.updateRatingForReview).toHaveBeenCalledWith(review);

        expect(mocks.auditLogCreate).toHaveBeenCalledWith(
            expect.objectContaining({
                adminId: "admin-id",
                action: "REVIEW_REMOVED",
                targetId: "review-id",
                targetModel: "Review"
            })
        );

        expect(result.message).toBe("Review removed successfully.");
    });

    it("does not remove a review that does not exist", async () => {
        mocks.reviewFindOne.mockResolvedValue(null);

        await expect(
            removeReview("review-id", "admin-id")
        ).rejects.toThrow("Review not found.");

        expect(mocks.updateRatingForReview).not.toHaveBeenCalled();
    });

    it("does not remove a review with an invalid ID", async () => {
        mocks.isValidObjectId.mockReturnValue(false);

        await expect(
            removeReview("invalid-id", "admin-id")
        ).rejects.toThrow("Invalid review id.");

        expect(mocks.reviewFindOne).not.toHaveBeenCalled();
        expect(mocks.updateRatingForReview).not.toHaveBeenCalled();
    });
});
