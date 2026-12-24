
import { beforeEach, describe, expect, it, vi } from "vitest";

const mocks = vi.hoisted(() => ({
    create: vi.fn(),
    find: vi.fn(),
    findOneAndUpdate: vi.fn()
}));

vi.mock("../../src/models/Notification.js", () => ({
    default: {
        create: mocks.create,
        find: mocks.find,
        findOneAndUpdate: mocks.findOneAndUpdate
    }
}));

const {
    createNotification,
    getMyNotifications,
    markAsRead,
    hideNotification
} = await import("../../src/modules/notifications/notifications.service.js");

describe("notifications service", () => {
    beforeEach(() => {
        vi.clearAllMocks();
    });

    it("creates a notification", async () => {
        const notificationData = {
            userId: "user-id",
            type: "LOAN_REQUEST",
            title: "New request",
            message: "You received a new loan request"
        };

        const notification = { _id: "notification-id", ...notificationData };

        mocks.create.mockResolvedValue(notification);

        const result = await createNotification(notificationData);

        expect(mocks.create).toHaveBeenCalledWith(notificationData);
        expect(result).toEqual(notification);
    });

    it("returns only visible notifications of the authenticated user", async () => {
        const notifications = [{ _id: "notification-id" }];

        const query = {
            sort: vi.fn().mockResolvedValue(notifications)
        };

        mocks.find.mockReturnValue(query);

        const result = await getMyNotifications("user-id");

        expect(mocks.find).toHaveBeenCalledWith({
            userId: "user-id",
            isHidden: false
        });

        expect(query.sort).toHaveBeenCalledWith({ createdAt: -1 });
        expect(result).toEqual(notifications);
    });

    it("marks a notification as read", async () => {
        const notification = {
            _id: "notification-id",
            isRead: true
        };

        mocks.findOneAndUpdate.mockResolvedValue(notification);

        const result = await markAsRead("notification-id", "user-id");

        expect(mocks.findOneAndUpdate).toHaveBeenCalledWith(
            {
                _id: "notification-id",
                userId: "user-id",
                isHidden: false
            },
            { isRead: true },
            { new: true }
        );

        expect(result).toEqual(notification);
    });

    it("hides a notification", async () => {
        const notification = {
            _id: "notification-id",
            isHidden: true
        };

        mocks.findOneAndUpdate.mockResolvedValue(notification);

        const result = await hideNotification("notification-id", "user-id");

        expect(mocks.findOneAndUpdate).toHaveBeenCalledWith(
            {
                _id: "notification-id",
                userId: "user-id"
            },
            { isHidden: true },
            { new: true }
        );

        expect(result).toEqual(notification);
    });

    it("returns null when the notification does not exist or does not belong to the user", async () => {
        mocks.findOneAndUpdate.mockResolvedValue(null);

        const result = await markAsRead("notification-id", "another-user-id");

        expect(result).toBeNull();
    });
});
