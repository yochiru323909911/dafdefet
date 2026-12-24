
import {
    getMyNotifications,
    markAsRead,
    hideNotification
} from "./notifications.service.js";

export const getMyNotificationsController = async (req, res) => {
    try {
        const userId = req.user.userId;

        const notifications = await getMyNotifications(userId);

        return res.status(200).json(notifications);

    } catch (error) {
        return res.status(500).json({
            message: "Failed to get notifications"
        });
    }
};

export const markAsReadController = async (req, res) => {
    try {
        const userId = req.user.userId;
        const notificationId = req.params.id;

        const notification = await markAsRead(notificationId, userId);

        if (!notification) {
            return res.status(404).json({
                message: "Notification not found"
            });
        }

        return res.status(200).json(notification);

    } catch (error) {
        return res.status(500).json({
            message: "Failed to mark notification as read"
        });
    }
};

export const hideNotificationController = async (req, res) => {
    try {
        const userId = req.user.userId;
        const notificationId = req.params.id;

        const notification = await hideNotification(notificationId, userId);

        if (!notification) {
            return res.status(404).json({
                message: "Notification not found"
            });
        }

        return res.status(200).json(notification);

    } catch (error) {
        return res.status(500).json({
            message: "Failed to hide notification"
        });
    }
};