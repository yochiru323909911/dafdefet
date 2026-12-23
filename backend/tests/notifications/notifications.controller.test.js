
import { beforeEach, describe, expect, it, vi } from "vitest";

const serviceMocks = vi.hoisted(() => ({
    getMyNotifications: vi.fn(),
    markAsRead: vi.fn(),
    hideNotification: vi.fn()
}));

vi.mock("../../src/modules/notifications/notifications.service.js", () => serviceMocks);

const {
    getMyNotificationsController,
    markAsReadController,
    hideNotificationController
} = await import(
    "../../src/modules/notifications/notifications.controller.js"
);

function createResponse() {
    return {
        status: vi.fn().mockReturnThis(),
        json: vi.fn().mockReturnThis()
    };
}

describe("notifications controller", () => {
    beforeEach(() => {
        vi.clearAllMocks();
    });

    it("returns the authenticated user's notifications", async () => {
        const request = {
            user: { userId: "user-id" }
        };

        const response = createResponse();
        const notifications = [{ _id: "notification-id" }];

        serviceMocks.getMyNotifications.mockResolvedValue(notifications);

        await getMyNotificationsController(request, response);

        expect(serviceMocks.getMyNotifications).toHaveBeenCalledWith("user-id");
        expect(response.status).toHaveBeenCalledWith(200);
        expect(response.json).toHaveBeenCalledWith(notifications);
    });

    it("returns 500 when fetching notifications fails", async () => {
        const request = {
            user: { userId: "user-id" }
        };

        const response = createResponse();

        serviceMocks.getMyNotifications.mockRejectedValue(new Error("Database error"));

        await getMyNotificationsController(request, response);

        expect(response.status).toHaveBeenCalledWith(500);
        expect(response.json).toHaveBeenCalledWith({
            message: "Failed to get notifications"
        });
    });

    it("marks a notification as read", async () => {
        const request = {
            params: { id: "notification-id" },
            user: { userId: "user-id" }
        };

        const response = createResponse();
        const notification = {
            _id: "notification-id",
            isRead: true
        };

        serviceMocks.markAsRead.mockResolvedValue(notification);

        await markAsReadController(request, response);

        expect(serviceMocks.markAsRead).toHaveBeenCalledWith(
            "notification-id",
            "user-id"
        );

        expect(response.status).toHaveBeenCalledWith(200);
        expect(response.json).toHaveBeenCalledWith(notification);
    });

    it("returns 404 when the notification to mark as read is not found", async () => {
        const request = {
            params: { id: "notification-id" },
            user: { userId: "user-id" }
        };

        const response = createResponse();

        serviceMocks.markAsRead.mockResolvedValue(null);

        await markAsReadController(request, response);

        expect(response.status).toHaveBeenCalledWith(404);
        expect(response.json).toHaveBeenCalledWith({
            message: "Notification not found"
        });
    });

    it("hides a notification", async () => {
        const request = {
            params: { id: "notification-id" },
            user: { userId: "user-id" }
        };

        const response = createResponse();
        const notification = {
            _id: "notification-id",
            isHidden: true
        };

        serviceMocks.hideNotification.mockResolvedValue(notification);

        await hideNotificationController(request, response);

        expect(serviceMocks.hideNotification).toHaveBeenCalledWith(
            "notification-id",
            "user-id"
        );

        expect(response.status).toHaveBeenCalledWith(200);
        expect(response.json).toHaveBeenCalledWith(notification);
    });

    it("returns 404 when the notification to hide is not found", async () => {
        const request = {
            params: { id: "notification-id" },
            user: { userId: "user-id" }
        };

        const response = createResponse();

        serviceMocks.hideNotification.mockResolvedValue(null);

        await hideNotificationController(request, response);

        expect(response.status).toHaveBeenCalledWith(404);
        expect(response.json).toHaveBeenCalledWith({
            message: "Notification not found"
        });
    });
});
