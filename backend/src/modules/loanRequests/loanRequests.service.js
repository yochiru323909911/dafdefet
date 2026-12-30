import LoanRequest from "../../models/LoanRequest.js";
import User from "../../models/User.js";
import BookCopy from "../../models/BookCopy.js";
import Loan from "../../models/Loan.js";
import ApiError from "../../utils/ApiError.js";
import mongoose from "mongoose";
import { dispatchNotification } from "../../services/notificationDispatcher.service.js";


// Helper function for sending notifications
const sendLoanNotification = async (userId, type, title, message, requestId) => {
    if (!userId) return;

    try {
        await dispatchNotification(
            {
                userId,
                type,
                title,
                message,
                relatedId: requestId,
                relatedModel: "LoanRequest"
            },
            {
                subject: title,
                text: message,
                html: `<p>${message}</p>`
            }
        );
    } catch (error) {
        console.error("Failed to dispatch loan notification:", error);
    }
};

export const createRequest = async (userId, request) => {
    const session = await mongoose.startSession();

    try {
        const newRequest = await session.withTransaction(async () => {

            const findUser = await User.findById(userId).session(session);
            if (!findUser || findUser.isBlocked)
                throw new ApiError("user not found or is blocked", 404);

            const findBookCopy = await BookCopy.findById(request.bookCopyId).session(session);
            if (!findBookCopy)
                throw new ApiError("book copy not found", 404);

            if (findBookCopy.availabilityStatus !== "available")
                throw new ApiError("book copy is not available", 409);

            if (findBookCopy.OwnerId.toString() === userId.toString())
                throw new ApiError("the owner couldn't request his own book", 403);

            const existRequest = await LoanRequest.findOne({
                borrowerId: userId,
                bookCopyId: request.bookCopyId,
                status: "Pending"
            }).session(session);

            if (existRequest)
                throw new ApiError("the user has an existing request", 409);

            const countRequests = await Loan.countDocuments({
                borrowerId: userId,
                status: { $in: ["AwaitingPickup", "Active"] }
            }).session(session);

            if (countRequests >= 2)
                throw new ApiError("there are already 2 approved requests", 409);

            const [createdRequest] = await LoanRequest.create([{
                bookCopyId: request.bookCopyId,
                borrowerId: userId,
                status: "Pending",
                requestedAt: new Date()
            }], { session });

            return {
                request: createdRequest,
                ownerId: findBookCopy.OwnerId
            };
        });

        // Notify the owner about the new loan request
        await sendLoanNotification(
            newRequest.ownerId,
            "LOAN_REQUEST",
            "New loan request",
            "Someone requested to borrow your book.",
            newRequest.request._id
        );
        return newRequest.request;

    } finally {
        await session.endSession();
    }
};
export const getMyLoanRequests = async (userId) => {
    const findUser = await User.findById(userId)
    if (!findUser || findUser.isBlocked)
        throw new ApiError("user not found or is blocked", 404);
    const myRequests = await LoanRequest.find({ borrowerId: userId })
    .populate("borrowerId","fullName profileImage")
    .populate({ path: "bookCopyId",
    populate:[{
      path: "bookId",
      select: "_id title author imageUrl"},
    {
      path: "OwnerId",
      select: "fullName city"}]})
    return myRequests
}
export const getReceivedRequests = async (userId) => {
    const findUser = await User.findById(userId)
    if (!findUser || findUser.isBlocked)
        throw new ApiError("user not found or is blocked", 404);
    const ReceiverBooks = await BookCopy.find({ OwnerId: userId }, { _id: 1 })
    const bookCopiesId = ReceiverBooks.map(book => book._id)
    const ReceiverRequests = await LoanRequest.find({ bookCopyId: { $in: bookCopiesId } })
    .populate("borrowerId","fullName profileImage phone borrowerRating")
    .populate({ path: "bookCopyId",
    populate:[{
      path: "bookId",
      select: "_id title author imageUrl"},
    {
      path: "OwnerId",
      select: "fullName city"}]})
    return ReceiverRequests
}

export const approveLoanRequest = async (userId, requestId) => {
    const session = await mongoose.startSession();

    try {
        const result = await session.withTransaction(async () => {
            const user = await User.findById(userId).session(session);
            if (!user)
                throw new ApiError("user not found", 404);
            const request = await LoanRequest.findById(requestId).session(session);
            if (!request)
                throw new ApiError("request not found", 404);

            const bookCopy = await BookCopy.findById(request.bookCopyId).session(session);
            if (!bookCopy)
                throw new ApiError("book copy not found", 404);

            if (bookCopy.availabilityStatus !== "available")
                throw new ApiError("bookCopy is not available", 409);

            if (request.status !== "Pending")
                throw new ApiError("request is not pending", 409);

            if (bookCopy.OwnerId?.toString() !== userId.toString())
                throw new ApiError("only the owner can approve this request", 403);

            const now = new Date();

            request.status = "Approved";
            request.respondedAt = now;

            const [loan] = await Loan.create([{
                bookCopyId: bookCopy._id,
                requestId: requestId,
                borrowerId: request.borrowerId,
                lenderId: userId,
                status: "AwaitingPickup",
                approvedAt: now,
                pickupDeadline: new Date(now.getTime() + 48 * 60 * 60 * 1000)
            }], { session });

            bookCopy.availabilityStatus = "awaiting_pickup";

            await bookCopy.save({ session });
            await request.save({ session });

            const rejectedRequests = await LoanRequest.find({
                bookCopyId: request.bookCopyId,
                _id: { $ne: request._id },
                status: "Pending"
            }).session(session);

            await LoanRequest.updateMany(
                {
                    bookCopyId: request.bookCopyId,
                    _id: { $ne: request._id },
                    status: "Pending"
                },
                {
                    $set: {
                        status: "Rejected",
                        respondedAt: now
                    }
                },
                { session }
            );

            return {
                request,
                rejectedRequests
            };
        });

        // Notify the borrower whose request was approved
        await sendLoanNotification(
            result.request.borrowerId,
            "LOAN_APPROVED",
            "Loan request approved",
            "Your request to borrow the book has been approved.",
            result.request._id
        );

        // Notify borrowers whose requests were automatically rejected
        for (const rejectedRequest of result.rejectedRequests) {
            await sendLoanNotification(
                rejectedRequest.borrowerId,
                "LOAN_REJECTED",
                "Loan request rejected",
                "Another borrower was approved for this book.",
                rejectedRequest._id
            );
        }

        return result.request;

    } finally {
        await session.endSession();
    }
};
export const rejectLoanRequest = async (userId, requestId) => {
    const request = await LoanRequest.findById(requestId)
    if (!request)
        throw new ApiError("request not found", 404);
    const findBookCopy = await BookCopy.findById(request.bookCopyId)
    if (!findBookCopy)
        throw new ApiError("book copy not found", 404);
    if (request.status !== "Pending")
        throw new ApiError("request is not pending", 409);
    const findUser = findBookCopy.OwnerId
    if (findUser?.toString() != userId.toString())
        throw new ApiError("user not found", 404);
    request.status = "Rejected"
    request.respondedAt = new Date()

    await request.save()

    await sendLoanNotification(
        request.borrowerId,
        "LOAN_REJECTED",
        "Loan request rejected",
        "Your request to borrow the book has been rejected.",
        request._id
    );

    return request
}

export const cancelLoanRequest = async (userId, requestId) => {
    const session = await mongoose.startSession();

    try {
        const result = await session.withTransaction(async () => {
            let bookBecameAvailable = false;
            const request = await LoanRequest.findById(requestId).session(session);

            if (!request)
                throw new ApiError("request not found", 404);

            if (request.borrowerId.toString() !== userId.toString())
                throw new ApiError("only the borrower can cancel this request", 403);

            const bookCopy = await BookCopy.findById(request.bookCopyId).session(session);

            if (!bookCopy)
                throw new ApiError("book copy not found", 404);

            if (request.status === "Approved") {

                const loan = await Loan.findOne({ requestId }).session(session);

                if (!loan)
                    throw new ApiError("loan not found", 404);

                if (loan.status !== "AwaitingPickup")
                    throw new ApiError("the loan is not waiting for pickup", 409);



                loan.status = "Canceled";
                bookCopy.availabilityStatus = "available";

                await loan.save({ session });
                await bookCopy.save({ session });
                bookBecameAvailable = true
            }
            else if (request.status !== "Pending") {
                throw new ApiError("request cannot be canceled in its current status", 409);
            }

            request.status = "Canceled";
            request.respondedAt = new Date();

            await request.save({ session });

            return {
                request,
                bookBecameAvailable,
                ownerId: bookCopy.OwnerId
            };
        });

        await sendLoanNotification(
            result.ownerId,
            "LOAN_CANCELLED",
            "Loan request cancelled",
            "A borrower has cancelled the request for your book.",
            result.request._id
        );

        if (result.bookBecameAvailable) {
            //notify wait list of result.request.bookCopy
        }

        return result.request;

    } finally {
        await session.endSession();
    }
};
