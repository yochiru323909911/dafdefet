import WaitList from "../../models/Waitlist.js"
import BookCopy from "../../models/BookCopy.js"
import User from "../../models/User.js"
import ApiError from "../../utils/ApiError.js"
import Loan from "../../models/Loan.js"
import LoanRequest from '../../models/LoanRequest.js'
export const getMyWaitList=async(userId)=>{
const user=await User.findById(userId)
 if(!user)
    throw new ApiError("user not found",404)
 const lists=await WaitList.find({userId})
 .populate({ path: "bookCopyId",
    populate:{
      path: "bookId",
      select: "title author imageUrl"}})
 return lists
}
export const addToWaitList=async(userId,bookId)=>{
const user=await User.findById(userId)
 if(!user||user.isBlocked)
    throw new ApiError("user not found or is blocked",404)
const book=await BookCopy.findById(bookId)
 if(!book)
    throw new ApiError("book copy not found",404)
if(book.availabilityStatus==='available')
    throw new ApiError("book copy is available",400)
if(book.OwnerId.toString()===userId.toString())
    throw new ApiError("owner cannot join waitlist for his own book",403)
   const request=await LoanRequest.findOne({bookCopyId:bookId,borrowerId:userId,status:{$in:["Pending","Approved"]}})
 if(request)
    throw new ApiError("this user has a active request for this bookcopy",409)

const list=await WaitList.findOne({bookCopyId:bookId,userId:userId,status:"waiting"})
if(list)
    throw new ApiError("this user still awaiting for this book copy",409)
   const loan=await Loan.findOne({bookCopyId:bookId,status:{$in:["Active","AwaitingPickup"]}})
   if(loan?.borrowerId.toString()===userId.toString())
        throw new ApiError("this book is already borrowed for this user",404)
    const newInList=await WaitList.create({
        bookCopyId:bookId,
        userId:userId,
        status:"waiting"
    })
   return newInList
}
export const removeFromWaitList=async(userId,id)=>{
  const user=await User.findById(userId)
 if(!user||user.isBlocked)
    throw new ApiError("user not found or blocked",404)
 const list=await WaitList.findById(id)
 if(!list)
    throw new ApiError("list not found",404)
 if(list.status!=="waiting")
        throw new ApiError("list is not active",400)
 if(list.userId.toString()!==userId.toString())
    throw new ApiError("user not match to remove from list",403)
 list.status="cancelled"
 await list.save()
 return list


}