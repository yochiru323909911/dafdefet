
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

const mocks = vi.hoisted(() => ({
    notificationCreate: vi.fn(),
    userFindOne: vi.fn(),
    sendEmail: vi.fn()
}));

vi.mock("../../src/models/Notification.js", () => ({
    default: {
        create: mocks.notificationCreate
    }
}));

vi.mock("../../src/models/User.js", () => ({
    default: {
        findOne: mocks.userFindOne
    }
}));

vi.mock("../../src/services/email.service.js", () => ({
    sendEmail: mocks.sendEmail
}));

const { dispatchNotification } = await import(
    "../../src/services/notificationDispatcher.service.js"
);

describe("notification dispatcher service", () => {
    beforeEach(() => {
        vi.clearAllMocks();

        mocks.notificationCreate.mockResolvedValue({
            _id: "notification-id"
        });

        mocks.userFindOne.mockResolvedValue({
            email: "user@example.com"
        });

        mocks.sendEmail.mockResolvedValue({});
    });

    afterEach(() => {
        vi.restoreAllMocks();
    });

    const notificationData = {
        userId: "user-id",
        type: "LOAN_REQUEST",
        title: "New loan request",
        message: "You received a new loan request"
    };

    const emailData = {
        subject: "New loan request",
        text: "You received a new loan request",
        html: "<p>You received a new loan request</p>"
    };

    it("saves the notification and sends an email", async () => {
        const notification = { _id: "notification-id" };

        mocks.notificationCreate.mockResolvedValue(notification);

        const result = await dispatchNotification(
            notificationData,
            emailData
        );

        expect(mocks.notificationCreate).toHaveBeenCalledWith(notificationData);

        expect(mocks.userFindOne).toHaveBeenCalledWith({
            _id: "user-id",
            isDeleted: false
        });

        expect(mocks.sendEmail).toHaveBeenCalledWith({
            to: "user@example.com",
            subject: emailData.subject,
            text: emailData.text,
            html: emailData.html
        });

        expect(result).toEqual(notification);
    });

    it("keeps the notification when the user does not exist", async () => {
        const notification = { _id: "notification-id" };

        mocks.notificationCreate.mockResolvedValue(notification);
        mocks.userFindOne.mockResolvedValue(null);

        const result = await dispatchNotification(
            notificationData,
            emailData
        );

        expect(mocks.notificationCreate).toHaveBeenCalledWith(notificationData);
        expect(mocks.sendEmail).not.toHaveBeenCalled();
        expect(result).toEqual(notification);
    });

    it("keeps the notification when the user has no email address", async () => {
        const notification = { _id: "notification-id" };

        mocks.notificationCreate.mockResolvedValue(notification);
        mocks.userFindOne.mockResolvedValue({ email: null });

        const result = await dispatchNotification(
            notificationData,
            emailData
        );

        expect(mocks.sendEmail).not.toHaveBeenCalled();
        expect(result).toEqual(notification);
    });

    it("keeps the notification when sending the email fails", async () => {
        const notification = { _id: "notification-id" };

        mocks.notificationCreate.mockResolvedValue(notification);
        mocks.sendEmail.mockRejectedValue(new Error("Email sending failed"));

        const consoleError = vi.spyOn(console, "error").mockImplementation(() => {});

        const result = await dispatchNotification(
            notificationData,
            emailData
        );

        expect(mocks.notificationCreate).toHaveBeenCalledWith(notificationData);
        expect(mocks.sendEmail).toHaveBeenCalled();
        expect(consoleError).toHaveBeenCalled();
        expect(result).toEqual(notification);
    });
});
