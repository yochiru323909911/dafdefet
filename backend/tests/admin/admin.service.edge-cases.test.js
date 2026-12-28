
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

describe("admin service edge cases", () => {
    beforeEach(() => {
        vi.clearAllMocks();

        mocks.isValidObjectId.mockReturnValue(true);
        mocks.auditLogCreate.mockResolvedValue({});
        mocks.updateRatingForReview.mockResolvedValue(undefined);
    });

    // Database errors during data retrieval

    it("propagates errors when getting users fails", async () => {
        const error = new Error("Database error");

        mocks.userFind.mockReturnValue({
            select: () => ({
                sort: () => Promise.reject(error)
            })
        });

        await expect(getAllUsers()).rejects.toThrow("Database error");
    });

    it("propagates errors when getting books fails", async () => {
        const error = new Error("Database error");

        const query = {
            populate: vi.fn(),
            sort: vi.fn().mockRejectedValue(error)
        };

        query.populate.mockReturnValue(query);

        mocks.bookFind.mockReturnValue(query);

        await expect(getAllBooks()).rejects.toThrow("Database error");
    });

    it("propagates errors when getting reviews fails", async () => {
        const error = new Error("Database error");

        const query = {
            populate: vi.fn(),
            sort: vi.fn().mockRejectedValue(error)
        };

        query.populate.mockReturnValue(query);

        mocks.reviewFind.mockReturnValue(query);

        await expect(getAllReviews()).rejects.toThrow("Database error");
    });

    it("propagates errors when getting loans fails", async () => {
        const error = new Error("Database error");

        const query = {
            populate: vi.fn().mockReturnThis(),
            then: (resolve, reject) =>
                Promise.reject(error).then(resolve, reject)
        };

        mocks.loanFind.mockReturnValue(query);

        await expect(getAllLoans()).rejects.toThrow("Database error");
    });

    it("propagates errors when getting loan requests fails", async () => {
        const error = new Error("Database error");

        const query = {
            populate: vi.fn(),
            sort: vi.fn().mockRejectedValue(error)
        };

        query.populate.mockReturnValue(query);

        mocks.loanRequestFind.mockReturnValue(query);

        await expect(getAllLoanRequests()).rejects.toThrow("Database error");
    });

    // Deleted users

    it("does not block a deleted or missing user", async () => {
        mocks.userFindOne.mockResolvedValue(null);

        await expect(
            blockUser("user-id", "admin-id")
        ).rejects.toThrow("User not found.");

        expect(mocks.auditLogCreate).not.toHaveBeenCalled();
    });

    it("does not unblock a deleted or missing user", async () => {
        mocks.userFindOne.mockResolvedValue(null);

        await expect(
            unblockUser("user-id", "admin-id")
        ).rejects.toThrow("User not found.");

        expect(mocks.loanFind).not.toHaveBeenCalled();
        expect(mocks.auditLogCreate).not.toHaveBeenCalled();
    });

    // Save errors

    it("does not create an audit log when saving a book fails", async () => {
        const book = {
            _id: "book-id",
            title: "Test Book",
            isDeleted: false,
            save: vi.fn().mockRejectedValue(
                new Error("Save failed")
            )
        };

        mocks.bookFindOne.mockResolvedValue(book);

        await expect(
            removeBook("book-id", "admin-id")
        ).rejects.toThrow("Save failed");

        expect(book.isDeleted).toBe(true);
        expect(mocks.auditLogCreate).not.toHaveBeenCalled();
    });

    // Rating update errors

    it("propagates a rating update error after removing a review", async () => {
        const review = {
            _id: "review-id",
            isDeleted: false,
            save: vi.fn().mockResolvedValue(true)
        };

        mocks.reviewFindOne.mockResolvedValue(review);

        mocks.updateRatingForReview.mockRejectedValue(
            new Error("Rating update failed")
        );

        await expect(
            removeReview("review-id", "admin-id")
        ).rejects.toThrow("Rating update failed");

        expect(review.isDeleted).toBe(true);
        expect(review.save).toHaveBeenCalledOnce();
        expect(mocks.updateRatingForReview).toHaveBeenCalledWith(review);
        expect(mocks.auditLogCreate).not.toHaveBeenCalled();
    });

    // Audit log errors

    it("propagates an audit log error after removing a review", async () => {
        const review = {
            _id: "review-id",
            isDeleted: false,
            save: vi.fn().mockResolvedValue(true)
        };

        mocks.reviewFindOne.mockResolvedValue(review);

        mocks.auditLogCreate.mockRejectedValue(
            new Error("Audit log failed")
        );

        await expect(
            removeReview("review-id", "admin-id")
        ).rejects.toThrow("Audit log failed");

        expect(review.isDeleted).toBe(true);
        expect(review.save).toHaveBeenCalledOnce();
        expect(mocks.updateRatingForReview).toHaveBeenCalledWith(review);
    });

    // Duplicate overdue loan IDs

    it("does not add duplicate overdue loan IDs when unblocking a user", async () => {
        const user = {
            _id: "user-id",
            isBlocked: true,
            adminUnblockedLoanIds: ["loan-1"],
            save: vi.fn().mockResolvedValue(true)
        };

        mocks.userFindOne.mockResolvedValue(user);

        mocks.loanFind.mockReturnValue({
            select: vi.fn().mockResolvedValue([
                { _id: "loan-1" },
                { _id: "loan-2" }
            ])
        });

        await unblockUser("user-id", "admin-id");

        expect(user.adminUnblockedLoanIds).toEqual([
            "loan-1",
            "loan-2"
        ]);
    });
});
