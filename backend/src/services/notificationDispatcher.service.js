
import Notification from "../models/Notification.js";
import User from "../models/User.js";
import { sendEmail } from "./email.service.js";

export const dispatchNotification = async (notificationData, emailData) => {

    // Save notification in the database
    const notification = await Notification.create(notificationData);

    // Find the user who should receive the notification
    const user = await User.findOne({
        _id: notificationData.userId,
        isDeleted: false
    });

    // Check if the user exists and has an email address
    if (!user || !user.email) {
        return notification;
    }

    // Try to send an email
    try {
        await sendEmail({
            to: user.email,
            subject: emailData.subject,
            text: emailData.text,
            html: emailData.html
        });
    } catch (error) {
        console.error("Failed to send notification email:", error);
    }

    return notification;
};
