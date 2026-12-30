import Notification from "../../models/Notification.js";

export const createNotification = async (notificationData) => {
    const notification = await Notification.create(notificationData);

    return notification;
};

export const getMyNotifications = async (userId) => {
    const notifications = await Notification.find({
        userId: userId,
        isHidden: false
    }).sort({ createdAt: -1 });

    return notifications;
};

export const markAsRead = async (notificationId, userId) => {
    const notification = await Notification.findOneAndUpdate(
        {
            _id: notificationId,
            userId: userId,
            isHidden: false
        },
        {
            isRead: true
        },
        {
            new: true
        }
    );

    return notification;
};

export const hideNotification = async (notificationId, userId) => {
    const notification = await Notification.findOneAndUpdate(
        {
            _id: notificationId,
            userId: userId,
            isHidden: false
        },
        {
            isHidden: true
        },
        {
            new: true
        }
    );

    return notification;
};