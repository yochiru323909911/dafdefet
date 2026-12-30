
import mongoose from "mongoose";

const LoanSchema = new mongoose.Schema({
  bookCopyId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "BookCopy"
  },
  requestId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "LoanRequest"
  },
  borrowerId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "User"
  },
  lenderId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "User"
  },
  status: {
    type: String,
    enum: [
      "AwaitingPickup",
      "Active",
      "Returned",
      "Expired",
      "Canceled"
    ]
  },

  approvedAt: Date,
  pickupDeadline: Date,
  pickedUpAt: Date,
  dueDate: Date,
  returnedAt: Date,

  // מועד שליחת תזכורת ההחזרה
  dueDateReminderSentAt: {
    type: Date,
    default: null
  }

});

const Loan = mongoose.model("Loan", LoanSchema);

export default Loan;
