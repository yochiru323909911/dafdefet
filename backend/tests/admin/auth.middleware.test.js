
import { beforeEach, describe, expect, it, vi } from "vitest";

const mocks = vi.hoisted(() => ({
    verify: vi.fn(),
    findOne: vi.fn(),
    select: vi.fn()
}));

vi.mock("jsonwebtoken", () => ({
    default: {
        verify: mocks.verify
    }
}));

vi.mock("../../src/models/User.js", () => ({
    default: {
        findOne: mocks.findOne
    }
}));

import authMiddleware from "../../src/middleware/auth.middleware.js";

describe("authMiddleware", () => {
    function createResponse() {
        const response = {};

        response.status = vi.fn().mockReturnValue(response);
        response.json = vi.fn().mockReturnValue(response);

        return response;
    }

    beforeEach(() => {
        vi.clearAllMocks();

        process.env.JWT_SECRET = "test-secret";

        mocks.findOne.mockReturnValue({
            select: mocks.select
        });
    });

    it("returns 401 when authorization header is missing", async () => {
        const req = { headers: {} };
        const res = createResponse();
        const next = vi.fn();

        await authMiddleware(req, res, next);

        expect(res.status).toHaveBeenCalledWith(401);
        expect(res.json).toHaveBeenCalledWith({
            message: "Authentication required"
        });
        expect(next).not.toHaveBeenCalled();
        expect(mocks.verify).not.toHaveBeenCalled();
    });

    it("returns 401 when authorization header is not Bearer", async () => {
        const req = {
            headers: {
                authorization: "Basic some-token"
            }
        };
        const res = createResponse();
        const next = vi.fn();

        await authMiddleware(req, res, next);

        expect(res.status).toHaveBeenCalledWith(401);
        expect(res.json).toHaveBeenCalledWith({
            message: "Authentication required"
        });
        expect(next).not.toHaveBeenCalled();
    });

    it("returns 401 when token is invalid", async () => {
        const req = {
            headers: {
                authorization: "Bearer invalid-token"
            }
        };
        const res = createResponse();
        const next = vi.fn();

        mocks.verify.mockImplementation(() => {
            throw new Error("Invalid token");
        });

        const consoleSpy = vi
            .spyOn(console, "error")
            .mockImplementation(() => {});

        await authMiddleware(req, res, next);

        expect(res.status).toHaveBeenCalledWith(401);
        expect(res.json).toHaveBeenCalledWith({
            message: "Invalid or expired token"
        });
        expect(next).not.toHaveBeenCalled();

        consoleSpy.mockRestore();
    });

    it("returns 401 when user does not exist", async () => {
        const req = {
            headers: {
                authorization: "Bearer valid-token"
            }
        };
        const res = createResponse();
        const next = vi.fn();

        mocks.verify.mockReturnValue({
            userId: "user123"
        });

        mocks.select.mockResolvedValue(null);

        await authMiddleware(req, res, next);

        expect(mocks.findOne).toHaveBeenCalledWith({
            _id: "user123",
            isDeleted: false
        });

        expect(mocks.select).toHaveBeenCalledWith(
            "_id role isBlocked"
        );

        expect(res.status).toHaveBeenCalledWith(401);
        expect(res.json).toHaveBeenCalledWith({
            message: "User not found or account is inactive"
        });
        expect(next).not.toHaveBeenCalled();
    });

    it("sets req.user and calls next when authentication succeeds", async () => {
        const req = {
            headers: {
                authorization: "Bearer valid-token"
            }
        };
        const res = createResponse();
        const next = vi.fn();

        const user = {
            _id: "user123",
            role: "admin",
            isBlocked: false
        };

        mocks.verify.mockReturnValue({
            userId: "user123"
        });

        mocks.select.mockResolvedValue(user);

        await authMiddleware(req, res, next);

        expect(mocks.verify).toHaveBeenCalledWith(
            "valid-token",
            "test-secret"
        );

        expect(req.user).toEqual({
            userId: "user123",
            role: "admin",
            isBlocked: false
        });

        expect(next).toHaveBeenCalledOnce();
        expect(res.status).not.toHaveBeenCalled();
    });
});
