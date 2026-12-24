
import { describe, expect, it, vi } from "vitest";
import adminMiddleware from "../../src/middleware/admin.middleware.js";

describe("adminMiddleware", () => {
    function createResponse() {
        const response = {};

        response.status = vi.fn().mockReturnValue(response);
        response.json = vi.fn().mockReturnValue(response);

        return response;
    }

    it("returns 401 when user is not authenticated", () => {
        const req = {};
        const res = createResponse();
        const next = vi.fn();

        adminMiddleware(req, res, next);

        expect(res.status).toHaveBeenCalledWith(401);
        expect(res.json).toHaveBeenCalledWith({
            message: "Authentication required"
        });
        expect(next).not.toHaveBeenCalled();
    });

    it("returns 403 when user is not an admin", () => {
        const req = {
            user: {
                userId: "123",
                role: "user"
            }
        };
        const res = createResponse();
        const next = vi.fn();

        adminMiddleware(req, res, next);

        expect(res.status).toHaveBeenCalledWith(403);
        expect(res.json).toHaveBeenCalledWith({
            message: "Access denied. Admin privileges required."
        });
        expect(next).not.toHaveBeenCalled();
    });

    it("calls next when user is an admin", () => {
        const req = {
            user: {
                userId: "123",
                role: "admin"
            }
        };
        const res = createResponse();
        const next = vi.fn();

        adminMiddleware(req, res, next);

        expect(next).toHaveBeenCalledOnce();
        expect(res.status).not.toHaveBeenCalled();
        expect(res.json).not.toHaveBeenCalled();
    });
});
