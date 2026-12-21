import Loan from "../../models/Loan.js"
import User from "../../models/User.js"
import ApiError from "../../utils/ApiError.js"
import BookCopy from "../../models/BookCopy.js"
import { getBooksHandler } from "../books/books.controller.js"
import LoanRequest from "../../models/LoanRequest.js"
export const getMyBorrowings=async(userId)=>{
const user=await User.findById(userId)
if(!user||user.isBlocked)
    throw new ApiError('user not found or blocked',404)
const myBorrowed=await Loan.find({borrowerId:userId})
return myBorrowed
}
export const getMylents=async(userId)=>{
const user=await User.findById(userId)
if(!user||user.isBlocked)
    throw new ApiError('user not found or blocked',404)
const myLents=await Loan.find({lenderId:userId})
return myLents
}
export const pickupBook=async(userId,loanId)=>{
 const user=await User.findById(userId)
 if(!user||user.isBlocked)
    throw new ApiError('user not found or blocked',404)
 const loan=await Loan.findById(loanId)
 if(!loan)
    throw new ApiError("loan not found",404)
 if(loan.lenderId.toString()!==userId.toString())
    throw new ApiError("Only the lender can perform this action",403)
 if(loan.status!=="AwaitingPickup")
    throw new ApiError("the loan is not on status AwaitingPickup",400)
 const now = new Date();
 const book=await BookCopy.findById(loan.bookCopyId)
 if (!book)
    throw new ApiError("Book copy not found", 404)
 if(loan.pickupDeadline<now){
    const request=await LoanRequest.findById(loan.requestId)
    request.status="Expired"
    loan.status="Expired"
    book.availabilityStatus="available"
    //notify the wait list   //request get expire?
    await loan.save()
    await book.save()
    await request.save()
    throw new ApiError("pick up deadline has passed",400)}
 

loan.status = "Active";
book.availabilityStatus="borrowed"
loan.pickedUpAt = now;
loan.dueDate = new Date(now);
loan.dueDate.setDate(now.getDate() + 14);
await loan.save();
await book.save();
return loan
}
export const returnBook=async(userId,loanId)=>{
 const user=await User.findById(userId)
 if(!user||user.isBlocked)
    throw new ApiError('user not found or blocked',404)
 const loan=await Loan.findById(loanId)
 if(!loan)
    throw new ApiError("loan not found",404)
 if(loan.lenderId.toString()!==userId.toString())
    throw new ApiError("Only the lender can perform this action",403)
 if(loan.status!=="Active")
    throw new ApiError("the loan is not on status Active",400)
 const book=await BookCopy.findById(loan.bookCopyId)
 if (!book)
    throw new ApiError("Book copy not found", 404)
 loan.status="Returned"
  book.availabilityStatus="available"
  //notify
  ///check if to unblock this user
  const secondLoan=await Loan.find({borrowerId:loan.borrowerId,_id:{$ne:loan._id},status:"Active",dueDate:{$lt:new Date()}})
  const borrower=await User.findById(loan.borrowerId)
  if(borrower?.isBlocked&&secondLoan.length===0){
   borrower.isBlocked=false
  await borrower.save()
  }
  
  loan.returnedAt=new Date()
  await loan.save()
  await book.save()

 return loan
}
// const SwitchToUnBlockUser=(userId)=>{
//  const 
// }
export const cancelLoan=async(userId,loanId)=>{
    const user=await User.findById(userId)
 if(!user||user.isBlocked)
    throw new ApiError('user not found or blocked',404)
 const loan=await Loan.findById(loanId)
 if(!loan)
    throw new ApiError("loan not found",404)
 if(loan.borrowerId.toString()!==userId.toString())
    throw new ApiError("Only the borrower can perform this action",403)
 if(loan.status!=="AwaitingPickup")
    throw new ApiError("loan can not be canceled in its current status",400)
  const book=await BookCopy.findById(loan.bookCopyId)
  if (!book)
    throw new ApiError("Book copy not found", 404)
  loan.status="Canceled"
  book.availabilityStatus="available"
  //notify
  await loan.save()
  await book.save()
 return loan
}
////functions for cron
export const checkOverdueLoans=async()=>{
   const loans=await Loan.find({status:'Active'})
   for(const loan of loans){
        if(loan.dueDate<new Date())
        {
            const user=await User.findById(loan.borrowerId)
            if(user&&!user.isBlocked){
            user.isBlocked=true
            await user.save()}

    }
   }

}
export const expirePickup=async()=>{
   const loans=await Loan.find({status:"AwaitingPickup",pickupDeadline:{$lt:new Date()}})
   for(const loan of loans){
      loan.status="Expired"
      const request=await LoanRequest.findById(loan.requestId)
      if(request){
      request.status="Expired"
      await request.save()
   }
      const book=await BookCopy.findById(loan.bookCopyId)
   if(book){
       book.availabilityStatus="available"
       await book.save()

   }
     
      await loan.save()
   }
}