
import mongoose from "mongoose";
import Loan from "../../models/Loan.js";
import User from "../../models/User.js";
import ApiError from "../../utils/ApiError.js";
import BookCopy from "../../models/BookCopy.js";
import { getBooksHandler } from "../books/books.controller.js";
import LoanRequest from "../../models/LoanRequest.js";
import { dispatchNotification } from "../../services/notificationDispatcher.service.js";

export const getMyBorrowings = async (userId) => {
    const user = await User.findById(userId);

    if (!user) {
        throw new ApiError('user not found', 404);
    }

    const myBorrowed = await Loan.find({ borrowerId: userId })
        .populate("lenderId", "fullName profileImage")
        .populate({
            path: "bookCopyId",
            populate: {
                path: "bookId",
                select: "title author imageUrl"
            }
        });

    return myBorrowed;
};

export const getMylents = async (userId) => {
    const user = await User.findById(userId);

    if (!user) {
        throw new ApiError('user not found', 404);
    }

    const myLents = await Loan.find({ lenderId: userId })
        .populate("borrowerId", "fullName profileImage phone")
        .populate({
            path: "bookCopyId",
            populate: {
                path: "bookId",
                select: "title author imageUrl"
            }
        });

    return myLents;
};

export const pickupBook = async (userId, loanId) => {
    const session = await mongoose.startSession();

    try {
        const result = await session.withTransaction(async () => {

            const user = await User.findById(userId).session(session);

            if (!user || user.isBlocked)
                throw new ApiError("user not found or blocked", 404);

            const loan = await Loan.findById(loanId).session(session);

            if (!loan)
                throw new ApiError("loan not found", 404);

            if (loan.lenderId.toString() !== userId.toString())
                throw new ApiError("Only the lender can perform this action", 403);

            if (loan.status !== "AwaitingPickup")
                throw new ApiError("the loan is not on status AwaitingPickup", 400);

            const book = await BookCopy.findById(loan.bookCopyId).session(session);

            if (!book)
                throw new ApiError("Book copy not found", 404);

            const now = new Date();

            // pickup deadline has passed
            if (loan.pickupDeadline < now) {

                const request = await LoanRequest.findById(loan.requestId).session(session);

                if (request) {
                    request.status = "Expired";
                    await request.save({ session });
                }

                loan.status = "Expired";
                book.availabilityStatus = "available";

                await loan.save({ session });
                await book.save({ session });
                return { expired: true, loan, book };
            }

            // pickup is valid
            loan.status = "Active";
            book.availabilityStatus = "borrowed";

            loan.pickedUpAt = now;

            loan.dueDate = new Date(now);
            loan.dueDate.setDate(now.getDate() + 14);

            await loan.save({ session });
            await book.save({ session });

            return { expired: false, loan, book };
        });
        // Handle expired pickup after transaction
        if (result.expired) {
            try {
                const title = "מועד איסוף הספר פג";
                const message = "לא אספת את הספר במועד שנקבע, ולכן ההשאלה בוטלה והספר חזר להיות זמין.";

                await dispatchNotification(
                    {
                        userId: result.loan.borrowerId,
                        type: "LOAN_EXPIRED",
                        title,
                        message,
                        relatedId: result.loan._id,
                        relatedModel: "Loan"
                    },
                    {
                        subject: title,
                        text: message,
                        html: `<p>${message}</p>`
                    }
                );
            } catch (error) {
                console.error("Failed to send loan expired notification:", error);
            }

            // notify wait list of result.book
            throw new ApiError("pick up deadline has passed", 400);
        }

        return result.loan;
    }
    finally {
        await session.endSession();
    }
};


export const returnBook = async (userId, loanId) => {
    const session = await mongoose.startSession();

    try {
        const result = await session.withTransaction(async () => {

            const user = await User.findById(userId).session(session);

            if (!user || user.isBlocked)
                throw new ApiError("user not found or blocked", 404);

            const loan = await Loan.findById(loanId).session(session);

            if (!loan)
                throw new ApiError("loan not found", 404);

            if (loan.lenderId.toString() !== userId.toString())
                throw new ApiError("Only the lender can perform this action", 403);

            if (loan.status !== "Active")
                throw new ApiError("the loan is not on status Active", 400);

            const book = await BookCopy.findById(loan.bookCopyId).session(session);

            if (!book)
                throw new ApiError("Book copy not found", 404);

            loan.status = "Returned";
            book.availabilityStatus = "available";

            const now = new Date();

            const secondLoan = await Loan.find({
                borrowerId: loan.borrowerId,
                _id: { $ne: loan._id },
                status: "Active",
                dueDate: { $lt: now }
            }).session(session);

            const borrower = await User.findById(loan.borrowerId).session(session);

            if (borrower?.isBlocked && secondLoan.length === 0) {
                // notify admin to unblock the user
            }

            loan.returnedAt = now;

            await loan.save({ session });
            await book.save({ session });

            return { loan, book };
        });

        // Send notification to the borrower after successful return
        try {
            const title = "הספר הוחזר בהצלחה";
            const message = "הספר שהשאלת סומן כמוחזר במערכת. תודה!";

            await dispatchNotification(
                {
                    userId: result.loan.borrowerId,
                    type: "LOAN_RETURNED",
                    title,
                    message,
                    relatedId: result.loan._id,
                    relatedModel: "Loan"
                },
                {
                    subject: title,
                    text: message,
                    html: `<p>${message}</p>`
                }
            );
        } catch (error) {
            console.error("Failed to send loan returned notification:", error);
        }

        // notify wait list on result.book
        return result.loan;

    } finally {
        await session.endSession();
    }
};


export const cancelLoan = async (userId, loanId) => {
    const session = await mongoose.startSession();

    try {
        const result = await session.withTransaction(async () => {

            const user = await User.findById(userId).session(session);

            if (!user || user.isBlocked)
                throw new ApiError("user not found or blocked", 404);

            const loan = await Loan.findById(loanId).session(session);

            if (!loan)
                throw new ApiError("loan not found", 404);

            if (loan.borrowerId.toString() !== userId.toString())
                throw new ApiError("Only the borrower can perform this action", 403);

            if (loan.status !== "AwaitingPickup")
                throw new ApiError("loan can not be canceled in its current status", 400);

            const book = await BookCopy.findById(loan.bookCopyId).session(session);

            if (!book)
                throw new ApiError("Book copy not found", 404);

            loan.status = "Canceled";
            book.availabilityStatus = "available";

            await loan.save({ session });
            await book.save({ session });

            return { loan, book };
        });
        // Notify the lender that the loan was cancelled
        try {
            const title = "ההשאלה בוטלה";
            const message = "הלווה ביטל את ההשאלה לפני איסוף הספר.";

            await dispatchNotification(
                {
                    userId: result.loan.lenderId,
                    type: "LOAN_CANCELLED",
                    title,
                    message,
                    relatedId: result.loan._id,
                    relatedModel: "Loan"
                },
                {
                    subject: title,
                    text: message,
                    html: `<p>${message}</p>`
                }
            );
        } catch (error) {
            console.error("Failed to send loan cancelled notification:", error);
        }

        // notify the waitList- result.book

        return result.loan;
    }
    finally {
        await session.endSession();
    }
};

export const checkOverdueLoans = async () => {
    const loans = await Loan.find({
        status: "Active",
        dueDate: { $lt: new Date() }
    });

    for (const loan of loans) {
        const session = await mongoose.startSession();

        try {
            const result = await session.withTransaction(async () => {
                const user = await User.findById(loan.borrowerId).session(session);

                if (!user || user.isBlocked)
                    return null;

                // Skip overdue loans that were dismissed by an admin.
                const wasUnblockedByAdmin = user.adminUnblockedLoanIds?.some(
                    id => id.toString() === loan._id.toString()
                );

                if (wasUnblockedByAdmin)
                    return null;

                user.isBlocked = true;
                await user.save({ session });

                return user;
            });

            if (result) {
                try {
                    const title = "חשבונך נחסם";
                    const message = "חשבונך נחסם עקב איחור בהחזרת ספר. יש להחזיר את הספר כדי להסדיר את החסימה.";

                    await dispatchNotification(
                        {
                            userId: result._id,
                            type: "USER_BLOCKED",
                            title,
                            message,
                            relatedId: loan._id,
                            relatedModel: "Loan"
                        },
                        {
                            subject: title,
                            text: message,
                            html: `<p>${message}</p>`
                        }
                    );
                } catch (error) {
                    console.error("Failed to send overdue notification:", error);
                }
            }
        }
        finally {
            await session.endSession();
        }
    }
};

export const expirePickup = async () => {
    const loans = await Loan.find({
        status: "AwaitingPickup",
        pickupDeadline: { $lt: new Date() }
    });

    for (const loan of loans) {
        const session = await mongoose.startSession();

        try {
            const result = await session.withTransaction(async () => {

                const currentLoan = await Loan.findById(loan._id).session(session);

                if (!currentLoan || currentLoan.status !== "AwaitingPickup")
                    return null;

                currentLoan.status = "Expired";

                const request = await LoanRequest.findById(currentLoan.requestId).session(session);

                if (request) {
                    request.status = "Expired";
                    await request.save({ session });
                }

                const book = await BookCopy.findById(currentLoan.bookCopyId).session(session);

                if (book) {
                    book.availabilityStatus = "available";
                    await book.save({ session });
                }

                await currentLoan.save({ session });

                return { loan: currentLoan, book };
            });

            if (result?.loan) {
                try {
                    const title = "מועד איסוף הספר פג";
                    const message = "לא אספת את הספר במועד שנקבע, ולכן ההשאלה בוטלה והספר חזר להיות זמין.";

                    await dispatchNotification(
                        {
                            userId: result.loan.borrowerId,
                            type: "LOAN_EXPIRED",
                            title,
                            message,
                            relatedId: result.loan._id,
                            relatedModel: "Loan"
                        },
                        {
                            subject: title,
                            text: message,
                            html: `<p>${message}</p>`
                        }
                    );
                } catch (error) {
                    console.error("Failed to send loan expired notification:", error);
                }
            }

            if (result?.book) {
                // notify the waitList of result.book
            }
        }
        finally {
            await session.endSession();
        }
    }
};

export const sendDueDateReminders = async () => {
    const now = new Date();

    // Calculate the date two days from now
    const targetDate = new Date(now);
    targetDate.setDate(targetDate.getDate() + 2);
    targetDate.setHours(0, 0, 0, 0);

    // תחילת היום שאחריו
    const nextDay = new Date(targetDate);
    nextDay.setDate(nextDay.getDate() + 1);

    const loans = await Loan.find({
        status: "Active",
        dueDate: {
            $gte: targetDate,
            $lt: nextDay
        },
        dueDateReminderSentAt: null
    });

    for (const loan of loans) {
        try {
            const title = "תזכורת להחזרת ספר";
            const message = "נותרו יומיים עד למועד החזרת הספר שהשאלת. נא להחזיר אותו בזמן.";

            await dispatchNotification(
                {
                    userId: loan.borrowerId,
                    type: "LOAN_REMINDER",
                    title,
                    message,
                    relatedId: loan._id,
                    relatedModel: "Loan"
                },
                {
                    subject: title,
                    text: message,
                    html: `<p>${message}</p>`
                }
            );

            loan.dueDateReminderSentAt = new Date();
            await loan.save();

        } catch (error) {
            console.error(
                `Failed to send reminder for loan ${loan._id}:`,
                error
            );
        }
    }
};