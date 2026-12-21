import mongoose from "mongoose";
const WaitListSchema=new mongoose.Schema({

  bookCopyId: ObjectId,
  userId: ObjectId,

  isActive: Boolean,

  createdAt: Date,
  notifiedAt: Date

})
const WaitList=mongoose.model("WaitList",WaitListSchema)