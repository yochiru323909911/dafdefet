import mongoose from "mongoose";
const WaitListSchema=new mongoose.Schema({
    bookCopyId: { type: mongoose.Schema.Types.ObjectId, 
               ref: "BookCopy", required: true },
    userId: { type: mongoose.Schema.Types.ObjectId, 
             ref: "User", required: true }
  ,
  status: {
  type: String,
  enum: ["waiting", "notified", "cancelled"],
  default: "waiting",
},
  notifiedAt: Date

},
  {
    timestamps: true
  })
const WaitList=mongoose.model("WaitList",WaitListSchema)
export default WaitList