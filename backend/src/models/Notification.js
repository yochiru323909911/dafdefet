
import mongoose from "mongoose";

const notificationSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true
    },

    type: {
      type: String,
      enum: [
        "LOAN_REQUEST",
        "LOAN_APPROVED",
        "LOAN_REJECTED",
        "LOAN_CANCELLED",
        "LOAN_REMINDER",
        "LOAN_RETURNED",
        "LOAN_EXPIRED",
        "USER_BLOCKED"
      ],
      required: true
    },

    title: {
      type: String,
      required: true,
      trim: true
    },

    message: {
      type: String,
      required: true,
      trim: true
    },

    isRead: {
      type: Boolean,
      default: false
    },

    isHidden: {
      type: Boolean,
      default: false
    },

    relatedId: {
      type: mongoose.Schema.Types.ObjectId,
      default: null
    },

    relatedModel: {
      type: String,
      enum: ["LoanRequest", "Loan"],
      default: null
    }
  },
  {
    timestamps: true
  }
);

const Notification = mongoose.model("Notification", notificationSchema);

export default Notification;
