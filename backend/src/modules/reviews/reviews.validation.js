
import Joi from "joi";
import { objectId } from "../../middleware/validate.middleware.js";

// בדיקת הנתונים ליצירת ביקורת
export const createReviewSchema = Joi.object({
    type: Joi.string()
        .valid("BOOK", "LENDER", "BORROWER")
        .required(),

    loanId: objectId.required(),

    rating: Joi.number()
        .integer()
        .min(1)
        .max(5)
        .required(),

    comment: Joi.string()
        .trim()
        .max(1000)
        .allow('')
        .optional()
});

// בדיקת מזהה ספר בכתובת
export const bookReviewsParamsSchema = Joi.object({
    bookId: objectId.required()
});

// בדיקת מזהה משתמש בכתובת
export const userReviewsParamsSchema = Joi.object({
    userId: objectId.required()
});

// בדיקת סוג הביקורת לשליפת ביקורות משתמש
export const userReviewsQuerySchema = Joi.object({
    type: Joi.string()
        .valid("LENDER", "BORROWER")
        .required()
});
