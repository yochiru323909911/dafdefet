import mongoose from 'mongoose'
const loanRequestSchema=new mongoose.Schema({
bookCopyId:ObjectId,
borrowerId:ObjectId,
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