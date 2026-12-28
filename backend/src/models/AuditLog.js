
import mongoose from "mongoose";

const auditLogSchema = new mongoose.Schema(
    {
        // המנהל שביצע את הפעולה
        adminId: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "User",
            required: true
        },

        // סוג הפעולה
        action: {
            type: String,
            enum: [
                "USER_BLOCKED",
                "USER_UNBLOCKED",
                "BOOK_REMOVED",
                "REVIEW_REMOVED"
            ],
            required: true
        },

        // מזהה הפריט שעליו בוצעה הפעולה
        targetId: {
            type: mongoose.Schema.Types.ObjectId,
            required: true
        },

        // סוג הפריט
        targetModel: {
            type: String,
            enum: ["User", "Book", "Review"],
            required: true
        },

        // מידע נוסף על הפעולה
        details: {
            type: String,
            trim: true,
            default: null
        }
    },
    {
        timestamps: true
    }
);

const AuditLog = mongoose.model("AuditLog", auditLogSchema);

export default AuditLog;
