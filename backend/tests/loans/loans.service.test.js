
import { beforeEach, describe, expect, it, vi } from "vitest";

const mocks = vi.hoisted(() => ({
    loanFind: vi.fn(),
    userFindById: vi.fn(),
    startSession: vi.fn(),
    withTransaction: vi.fn(),
    endSession: vi.fn()
}));

vi.mock("mongoose", () => ({
    default: {
        startSession: mocks.startSession
    }
}));

vi.mock("../../src/models/Loan.js", () => ({
    default: {
        find: mocks.loanFind
    }
}));

vi.mock("../../src/models/User.js", () => ({
    default: {
        findById: mocks.userFindById
    }
}));

// These models are imported by loans.service.js,
// but are not needed for checkOverdueLoans tests.
vi.mock("../../src/models/BookCopy.js", () => ({
    default: {}
}));

vi.mock("../../src/models/LoanRequest.js", () => ({
    default: {}
}));

vi.mock("../../src/modules/books/books.controller.js", () => ({
    getBooksHandler: vi.fn()
}));

const { checkOverdueLoans } = await import(
    "../../src/modules/loans/loans.service.js"
);

describe("checkOverdueLoans", () => {
    let session;

    beforeEach(() => {
        vi.clearAllMocks();

        session = {
            withTransaction: mocks.withTransaction,
            endSession: mocks.endSession
        };

        mocks.startSession.mockResolvedValue(session);

        mocks.withTransaction.mockImplementation(async callback => {
            return await callback();
        });

        mocks.endSession.mockResolvedValue(undefined);
    });

    it("blocks a user with an overdue loan", async () => {
        const user = {
            _id: "user-1",
            isBlocked: false,
            adminUnblockedLoanIds: [],
            save: vi.fn().mockResolvedValue(true)
        };

        const loan = {
            _id: "loan-1",
            borrowerId: "user-1"
        };

        mocks.loanFind.mockResolvedValue([loan]);

        mocks.userFindById.mockReturnValue({
            session: vi.fn().mockResolvedValue(user)
        });

        await checkOverdueLoans();

        expect(user.isBlocked).toBe(true);
        expect(user.save).toHaveBeenCalledWith({ session });
        expect(mocks.endSession).toHaveBeenCalled();
    });

    it("does not block a user again for a loan dismissed by admin", async () => {
        const user = {
            _id: "user-1",
            isBlocked: false,
            adminUnblockedLoanIds: ["loan-1"],
            save: vi.fn().mockResolvedValue(true)
        };

        const loan = {
            _id: "loan-1",
            borrowerId: "user-1"
        };

        mocks.loanFind.mockResolvedValue([loan]);

        mocks.userFindById.mockReturnValue({
            session: vi.fn().mockResolvedValue(user)
        });

        await checkOverdueLoans();

        expect(user.isBlocked).toBe(false);
        expect(user.save).not.toHaveBeenCalled();
    });

    it("blocks a user for a new overdue loan even if an older loan was dismissed", async () => {
        const user = {
            _id: "user-1",
            isBlocked: false,
            adminUnblockedLoanIds: ["old-loan"],
            save: vi.fn().mockResolvedValue(true)
        };

        const loan = {
            _id: "new-loan",
            borrowerId: "user-1"
        };

        mocks.loanFind.mockResolvedValue([loan]);

        mocks.userFindById.mockReturnValue({
            session: vi.fn().mockResolvedValue(user)
        });

        await checkOverdueLoans();

        expect(user.isBlocked).toBe(true);
        expect(user.save).toHaveBeenCalledWith({ session });
    });

    it("does not block a user who is already blocked", async () => {
        const user = {
            _id: "user-1",
            isBlocked: true,
            adminUnblockedLoanIds: [],
            save: vi.fn().mockResolvedValue(true)
        };

        const loan = {
            _id: "loan-1",
            borrowerId: "user-1"
        };

        mocks.loanFind.mockResolvedValue([loan]);

        mocks.userFindById.mockReturnValue({
            session: vi.fn().mockResolvedValue(user)
        });

        await checkOverdueLoans();

        expect(user.save).not.toHaveBeenCalled();
    });
});
