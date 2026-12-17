import LoanRequest from "../../models/LoanRequest.js";
import User from "../../models/User.js";
import BookCopy from "../../models/BookCopy.js";
import Loan from "../../models/Loan.js";
export const createRequest=async(userId,request)=>{
    const findUser=await User.findById(userId)
    if(!findUser||findUser.isBlocked)
        throw new Error("user not found or is blocked");
    const findBookCopy=await BookCopy.findById(request.bookCopyId)
    if(!findBookCopy)
        throw new Error("book copy not found");
    if(findBookCopy.availabilityStatus!=="available")     
        throw new Error("book copy is not available");
    if(findBookCopy.ownerId.toString()===userId.toString())
        throw new Error("the owner could'nt request himself");
    const existRequest=await LoanRequest.findOne(
        {borrowerId:userId,bookCopyId:request.bookCopyId,status:{$in:["Pending","Approved"]}})
        if(existRequest)
            throw new Error("the user has an existing request");
     const countRequests=await Loan.countDocuments({
        borrowerId:userId,
        status:{$in:["AwaitingPickup","Active"]}
     })
     if(countRequests>=2)
        throw new Error("there are already 2 approved requests");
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
        throw new Error("user not found or is blocked");
    const myRequests=await LoanRequest.find({borrowerId:userId})
        return myRequests
}
export const getReceivedRequests=async(userId)=>{
      const findUser=await User.findById(userId)
     if(!findUser||findUser.isBlocked)
        throw new Error("user not found or is blocked");
    const ReceiverBooks=await BookCopy.find({ownerId:userId},{_id:1})
    const bookCopiesId=ReceiverBooks.map(book=>book._id)
    const ReceiverRequests=await LoanRequest.find({bookCopyId:{$in:bookCopiesId}})
    return ReceiverRequests
}
export const approveLoanRequest=async(userId,requestId)=>{
      const request=await LoanRequest.findById(requestId)
    if(!request)
        throw new Error("request not found");
       const findBookCopy=await BookCopy.findById(request.bookCopyId)
    if(!findBookCopy)
        throw new Error("book copy not found");
    if(findBookCopy.availabilityStatus!=="available")
       throw new Error("bookCopy is not available");
    if(request.status!=="Pending")
        throw new Error("request is not pending");
    const findUser=findBookCopy.ownerId
    if(findUser.toString()!=userId.toString())
        throw new Error("user not found or blocked");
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
    return request

        
}
export const rejectLoanRequest=async(userId,requestId)=>{
     const request=await LoanRequest.findById(requestId)
    if(!request)
        throw new Error("request not found");
       const findBookCopy=await BookCopy.findById(request.bookCopyId)
    if(!findBookCopy)
        throw new Error("book copy not found");
    if(request.status!=="Pending")
        throw new Error("request is not pending");
    const findUser=findBookCopy.ownerId
    if(findUser.toString()!=userId.toString())
        throw new Error("user not found");
    request.status="Rejected"
    request.respondedAt=new Date()

    await request.save()
    return request
}
export const cancelLoanRequest=async(userId,requestId)=>{
 const request=await LoanRequest.findById(requestId)
    if(!request)
        throw new Error("request not found");
       const findBookCopy=await BookCopy.findById(request.bookCopyId)
    if(!findBookCopy)
        throw new Error("book copy not found");
    if(request.borrowerId.toString()!=userId.toString())
        throw new Error("user not found or blocked");
    if(request.status==="Pending")
            request.status="Canceled"
    else{
        if(request.status==='Approved'){
          const loan=await Loan.findOne({requestId:requestId})
          if(!loan)
            throw new Error("loan not found");
           if(loan.status!=="AwaitingPickup")
            throw new Error("the loan is not wait for pick up");
            findBookCopy.availabilityStatus="available"
            await findBookCopy.save()
            loan.status="Canceled"
            await loan.save()
        }
        else{
            throw new Error("status is not pending or wait to pick up");
            
        }
           
    }
        request.status="Canceled"
        request.respondedAt=new Date()

    await request.save()
    return request 
}
