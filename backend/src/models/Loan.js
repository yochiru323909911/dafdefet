import mongoose from "mongoose";
const LoanScema=new mongoose.Schema({

  bookCopyId: ObjectId,
  requestId: ObjectId,

  borrowerId: ObjectId,
  lenderId: ObjectId,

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

  createdAt: Date

})
const Loan=mongoose.model("Loan",LoanScema)
export default Loan