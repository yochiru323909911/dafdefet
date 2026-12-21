
import Review from "../../models/Review.js";
import Loan from "../../models/Loan.js";
import mongoose from "mongoose";
import BookCopy from "../../models/BookCopy.js";

async function createReview(reviewData, userId) {

    // בדיקה שסוג הביקורת תקין
    if (!["BOOK", "LENDER", "BORROWER"].includes(reviewData.type)) {
        const error = new Error("Invalid review type");
        error.statusCode = 400;
        throw error;
    }

    // בדיקה שהדירוג תקין
    if (
        !Number.isInteger(reviewData.rating) ||
        reviewData.rating < 1 ||
        reviewData.rating > 5
    ) {
        const error = new Error("Rating must be an integer between 1 and 5");
        error.statusCode = 400;
        throw error;
    }

    // בדיקה שתוכן הביקורת הוא מחרוזת, אם נשלח
    if (
        reviewData.comment !== undefined &&
        typeof reviewData.comment !== "string"
    ) {
        const error = new Error("Comment must be a string");
        error.statusCode = 400;
        throw error;
    }

    // בדיקה שאורך התגובה אינו עולה על 1000 תווים
    if (reviewData.comment && reviewData.comment.length > 1000) {
        const error = new Error("Comment cannot exceed 1000 characters");
        error.statusCode = 400;
        throw error;
    }

    // בדיקה שמזהה ההשאלה תקין
    if (!mongoose.isValidObjectId(reviewData.loanId)) {
        const error = new Error("Invalid loan ID");
        error.statusCode = 400;
        throw error;
    }

    // חיפוש ההשאלה במסד הנתונים
    const loan = await Loan.findById(reviewData.loanId);

    // בדיקה שההשאלה קיימת
    if (!loan) {
        const error = new Error("Loan not found");
        error.statusCode = 404;
        throw error;
    }

    // בדיקה שמזהי השואל והמשאיל קיימים
    if (!loan.borrowerId || !loan.lenderId) {
        const error = new Error("Loan is missing borrower or lender information");
        error.statusCode = 500;
        throw error;
    }

    // בדיקה שההשאלה הוחזרה
    if (loan.status !== "Returned") {
        const error = new Error("Review can only be created for returned loans");
        error.statusCode = 400;
        throw error;
    }

    // בדיקה שרק השואל רשאי לכתוב ביקורת על הספר או על המשאיל
    if (
        (reviewData.type === "BOOK" || reviewData.type === "LENDER") &&
        loan.borrowerId.toString() !== userId.toString()
    ) {
        const error = new Error("Only the borrower can create this review");
        error.statusCode = 403;
        throw error;
    }

    // בדיקה שרק המשאיל רשאי לכתוב ביקורת על השואל
    if (
        reviewData.type === "BORROWER" &&
        loan.lenderId.toString() !== userId.toString()
    ) {
        const error = new Error("Only the lender can create this review");
        error.statusCode = 403;
        throw error;
    }

    // בדיקה שלא קיימת כבר ביקורת מאותו סוג עבור ההשאלה
    const existingReview = await Review.findOne({
        loanId: reviewData.loanId,
        type: reviewData.type
    });

    if (existingReview) {
        const error = new Error("Review of this type already exists for this loan");
        error.statusCode = 409;
        throw error;
    }

    // קביעת המשתמש שעליו נכתבה הביקורת
    let targetUserId = null;

    if (reviewData.type === "LENDER") {
        targetUserId = loan.lenderId;
    }

    if (reviewData.type === "BORROWER") {
        targetUserId = loan.borrowerId;
    }

    // יצירת אובייקט הביקורת
    const reviewDataToSave = {
        type: reviewData.type,
        authorId: userId,
        loanId: reviewData.loanId,
        rating: reviewData.rating,
        comment: reviewData.comment
    };

    // הוספת מזהה הספר עבור ביקורת מסוג BOOK
    if (reviewData.type === "BOOK") {

        // בדיקה שמזהה העותק תקין
        if (!mongoose.isValidObjectId(loan.bookCopyId)) {
            const error = new Error("Invalid book copy ID");
            error.statusCode = 500;
            throw error;
        }

        // חיפוש העותק וקבלת מזהה הספר המקורי
        const bookCopy = await BookCopy.findById(loan.bookCopyId);

        if (!bookCopy) {
            const error = new Error("Book copy not found");
            error.statusCode = 500;
            throw error;
        }

        reviewDataToSave.bookId = bookCopy.bookId;

    } else {
        // הוספת מזהה המשתמש עבור ביקורת מסוג LENDER או BORROWER
        reviewDataToSave.targetUserId = targetUserId;
    }

    // שמירת הביקורת במסד הנתונים
    const review = await Review.create(reviewDataToSave);

    // החזרת הביקורת שנוצרה
    return review;
}

export default { createReview };
