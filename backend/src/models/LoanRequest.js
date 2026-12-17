import mongoose from 'mongoose'
const loanRequestSchema=new mongoose.Schema({
bookCopyId:{
  type:mongoose.Schema.Types.ObjectId,
  ref:"BookCopy"
},
borrowerId:{
  type:mongoose.Schema.Types.ObjectId,
  ref:"User"
},
status:{
    type:String,
    enum:[
       "Pending",
      "Approved",
      "Rejected",
      "Cancelled",
      "Expired" 
    ]
},
 requestedAt: Date,
  respondedAt: Date
})
const LoanRequest=mongoose.model("LoanRequest",loanRequestSchema)
export default LoanRequest