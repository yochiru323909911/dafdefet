
import { describe, expect, it, vi } from "vitest";

const middlewareMocks = vi.hoisted(() => ({
    authMiddleware: vi.fn(),
    adminMiddleware: vi.fn()
}));

const controllerMocks = vi.hoisted(() => ({
    getAllUsersController: vi.fn(),
    getAllBooksController: vi.fn(),
    getAllReviewsController: vi.fn(),
    getAllLoansController: vi.fn(),
    getAllLoanRequestsController: vi.fn(),
    removeBookController: vi.fn(),
    blockUserController: vi.fn(),
    unblockUserController: vi.fn(),
    removeReviewController: vi.fn()
}));

vi.mock("../../src/middleware/auth.middleware.js", () => ({
    default: middlewareMocks.authMiddleware
}));

vi.mock("../../src/middleware/admin.middleware.js", () => ({
    default: middlewareMocks.adminMiddleware
}));

vi.mock("../../src/modules/admin/admin.controller.js", () => controllerMocks);

const router = (await import("../../src/modules/admin/admin.routes.js")).default;

describe("admin routes", () => {
    const routes = router.stack
        .filter(layer => layer.route)
        .map(layer => ({
            path: layer.route.path,
            method: Object.keys(layer.route.methods)[0],
            handlers: layer.route.stack.map(item => item.handle)
        }));

    it("registers all admin routes", () => {
        expect(routes).toHaveLength(9);
    });

    it("protects every route with authentication and admin middleware", () => {
        routes.forEach(route => {
            expect(route.handlers[0]).toBe(middlewareMocks.authMiddleware);
            expect(route.handlers[1]).toBe(middlewareMocks.adminMiddleware);
        });
    });

    it("registers the correct GET routes", () => {
        const getRoutes = routes
            .filter(route => route.method === "get")
            .map(route => route.path);

        expect(getRoutes).toEqual([
            "/users",
            "/books",
            "/reviews",
            "/loans",
            "/loan-requests"
        ]);
    });

    it("registers the correct DELETE routes", () => {
        const deleteRoutes = routes
            .filter(route => route.method === "delete")
            .map(route => route.path);

        expect(deleteRoutes).toEqual([
            "/books/:bookId",
            "/reviews/:reviewId"
        ]);
    });

    it("registers the correct PATCH routes", () => {
        const patchRoutes = routes
            .filter(route => route.method === "patch")
            .map(route => route.path);

        expect(patchRoutes).toEqual([
            "/users/:userId/block",
            "/users/:userId/unblock"
        ]);
    });

    it("connects each route to the correct controller", () => {
        const expectedControllers = [
            controllerMocks.getAllUsersController,
            controllerMocks.getAllBooksController,
            controllerMocks.getAllReviewsController,
            controllerMocks.getAllLoansController,
            controllerMocks.getAllLoanRequestsController,
            controllerMocks.removeBookController,
            controllerMocks.blockUserController,
            controllerMocks.unblockUserController,
            controllerMocks.removeReviewController
        ];

        routes.forEach((route, index) => {
            expect(route.handlers[2]).toBe(expectedControllers[index]);
        });
    });
});
