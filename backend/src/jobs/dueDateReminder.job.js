import cron from "node-cron";
import { sendDueDateReminders } from "../modules/loans/loans.service.js";

cron.schedule("0 0 * * * *", async () => {
    try {
        await sendDueDateReminders();
        console.log("Due date reminders sent successfully");
    } catch (error) {
        console.error("Failed to send due date reminders:", error);
    }
});