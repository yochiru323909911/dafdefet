import LoanRequest from "../../models/LoanRequest.js";
import User from "../../models/User.js";
import BookCopy from "../../models/BookCopy.js";
import Loan from "../../models/Loan.js";
import ApiError from "../../utils/ApiError.js";
export const createRequest=async(userId,request)=>{
    const findUser=await User.findById(userId)
    if(!findUser||findUser.isBlocked)
        throw new ApiError("user not found or is blocked",404);
       
    const findBookCopy=await BookCopy.findById(request.bookCopyId)
    if(!findBookCopy)
       throw new ApiError("book copy not found",404)
    if(findBookCopy.availabilityStatus!=="available")     
        throw new ApiError("book copy is not available",409);
    if(findBookCopy.OwnerId?.toString()===userId.toString())
        throw new ApiError("the owner could'nt request himself",403);
    const existRequest=await LoanRequest.findOne(
        {borrowerId:userId,bookCopyId:request.bookCopyId,status:{$in:["Pending","Approved"]}})
        if(existRequest)
            throw new ApiError("the user has an existing request",409);
     const countRequests=await Loan.countDocuments({
        borrowerId:userId,
        status:{$in:["AwaitingPickup","Active"]}
     })
     if(countRequests>=2)
        throw new ApiError("there are already 2 approved requests",409);
        const newRequest=await LoanRequest.insertOne({
            bookCopyId:request.bookCopyId,
            borrowerId:userId,
            status:"Pending",
            requestedAt:new Date()
        })
            
       return newRequest 
        

}
export const getMyLoanRequests=async(userId)=>{
     const findUser=await User.findById(userId)
     if(!findUser||findUser.isBlocked)
        throw new ApiError("user not found or is blocked",404);
    const myRequests=await LoanRequest.find({borrowerId:userId})
        return myRequests
}
export const getReceivedRequests=async(userId)=>{
      const findUser=await User.findById(userId)
     if(!findUser||findUser.isBlocked)
        throw new ApiError("user not found or is blocked",404);
    const ReceiverBooks=await BookCopy.find({OwnerId:userId},{_id:1})
    const bookCopiesId=ReceiverBooks.map(book=>book._id)
    const ReceiverRequests=await LoanRequest.find({bookCopyId:{$in:bookCopiesId}})
    return ReceiverRequests
}
export const approveLoanRequest=async(userId,requestId)=>{
      const request=await LoanRequest.findById(requestId)
    if(!request)
        throw new ApiError("request not found",404);
       const findBookCopy=await BookCopy.findById(request.bookCopyId)
    if(!findBookCopy)
        throw new ApiError("book copy not found",404);
    if(findBookCopy.availabilityStatus!=="available")
       throw new ApiError("bookCopy is not available",409);
    if(request.status!=="Pending")
        throw new ApiError("request is not pending",409);
    const findUser=findBookCopy.OwnerId
    if(findUser?.toString()!=userId.toString())
        throw new ApiError("user not found or blocked",404);
    request.status="Approved"
    request.respondedAt=new Date()
    const now=new Date()
    await Loan.insertOne(
        {bookCopyId:findBookCopy._id,
        requestId:requestId,
        borrowerId:request.borrowerId,
        lenderId:userId,
        status:"AwaitingPickup",
        approvedAt:now,
        pickupDeadline:new Date(now.getTime() + 48 * 60 * 60 * 1000)
    })
    findBookCopy.availabilityStatus="awaiting_pickup"
    await findBookCopy.save()
    await request.save()

    //reject the other requests for this copy
    await LoanRequest.updateMany(
    {
        bookCopyId: request.bookCopyId,
        _id: { $ne: request._id },
        status: "Pending"
    },
    {
        $set: {
            status: "Rejected",
            respondedAt: new Date()
        }
    }
)
    return request

        
}
export const rejectLoanRequest=async(userId,requestId)=>{
     const request=await LoanRequest.findById(requestId)
    if(!request)
        throw new ApiError("request not found",404);
       const findBookCopy=await BookCopy.findById(request.bookCopyId)
    if(!findBookCopy)
        throw new ApiError("book copy not found",404);
    if(request.status!=="Pending")
        throw new ApiError("request is not pending",409);
    const findUser=findBookCopy.OwnerId
    if(findUser?.toString()!=userId.toString())
        throw new ApiError("user not found",404);
    request.status="Rejected"
    request.respondedAt=new Date()

    await request.save()
    return request
}
export const cancelLoanRequest=async(userId,requestId)=>{
 const request=await LoanRequest.findById(requestId)
    if(!request)
        throw new ApiError("request not found",404);
       const findBookCopy=await BookCopy.findById(request.bookCopyId)
    if(!findBookCopy)
        throw new ApiError("book copy not found",404);
    if(request.borrowerId.toString()!=userId.toString())
        throw new ApiError("user not found or blocked",404);
    if(request.status==="Pending")
            request.status="Canceled"
    else{
        if(request.status==='Approved'){
          const loan=await Loan.findOne({requestId:requestId})
          if(!loan)
            throw new ApiError("loan not found",404);
           if(loan.status!=="AwaitingPickup")
            throw new ApiError("the loan is not wait for pick up",409);
            findBookCopy.availabilityStatus="available"
            await findBookCopy.save()
            loan.status="Canceled"
            await loan.save()
        }
        else{
            throw new ApiError("status is not pending or wait to pick up",409);
            
        }
           
    }
        request.status="Canceled"
        request.respondedAt=new Date()

    await request.save()
    return request 
}
