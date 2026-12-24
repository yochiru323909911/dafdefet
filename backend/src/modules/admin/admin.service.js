
import mongoose from "mongoose";
import Book from "../../models/Book.js";
import AuditLog from "../../models/AuditLog.js";

async function removeBook(bookId, adminId) {
    if (!mongoose.isValidObjectId(bookId)) {
        throw new Error("Invalid book id.");
    }

    const book = await Book.findOne({
        _id: bookId,
        isDeleted: false
    });

    if (!book) {
        throw new Error("Book not found or already removed.");
    }

    // Soft delete: the book remains in the database to preserve loan history.
    book.isDeleted = true;
    await book.save();

    // Record the admin action.
    await AuditLog.create({
        adminId,
        action: "BOOK_REMOVED",
        targetId: book._id,
        targetModel: "Book",
        details: `Book "${book.title}" was removed by admin.`
    });

    return {
        message: "Book removed successfully."
    };
}

export { removeBook };
