
import mongoose from "mongoose";

const reviewSchema = new mongoose.Schema(
    {
        // סוג הביקורת
        type: {
            type: String,
            enum: ["BOOK", "LENDER", "BORROWER"],
            required: true
        },

        // המשתמש שכתב את הביקורת
        authorId: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "User",
            required: true
        },

        // המשתמש שעליו נכתבה הביקורת
        // נדרש רק בביקורות LENDER ו-BORROWER
        targetUserId: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "User",
            required: function () {
                return this.type === "LENDER" || this.type === "BORROWER";
            }
        },

        // הספר שעליו נכתבה הביקורת
        // נדרש רק בביקורת BOOK
        bookId: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "Book",
            required: function () {
                return this.type === "BOOK";
            }
        },

        // ההשאלה שאליה שייכת הביקורת
        loanId: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "Loan",
            required: true
        },

        // דירוג בין 1 ל-5
        rating: {
            type: Number,
            required: true,
            min: 1,
            max: 5,
            validate: {
                validator: Number.isInteger,
                message: "Rating must be an integer"
            }
        },

        // תוכן הביקורת
        comment: {
            type: String,
            trim: true,
            maxlength: 1000
        },

        //עבור המנהל: מחיקה רכה לביקורת
        isDeleted: {
            type: Boolean,
            default: false
        }
    },
    {
        timestamps: true
    }
);

// מאפשר ביקורת פעילה אחת מכל סוג לכל השאלה
reviewSchema.index(
    { loanId: 1, type: 1 },
    {
        unique: true,
        partialFilterExpression: {
            isDeleted: false
        }
    }
);

const Review = mongoose.model("Review", reviewSchema);

export default Review;
