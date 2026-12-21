import mongoose from 'mongoose';
import Book from '../../models/Book.js';
import BookCopy from '../../models/BookCopy.js';

async function createBookCopy(bookId, copyData = {}) {
  if (!mongoose.isValidObjectId(bookId)) {
    throw new Error('Invalid book id.');
  }

  const book = await Book.findById(bookId).lean();
  if (!book) {
    throw new Error('Book not found.');
  }

  const copy = {
    bookId,
    condition: copyData.condition || 'good',
    availabilityStatus: 'available',
  };

  if (copyData.ownerId && mongoose.isValidObjectId(copyData.ownerId)) {
    copy.OwnerId = copyData.ownerId;
  }

  return BookCopy.create(copy);
}

async function getBookCopies(bookId) {
  if (!mongoose.isValidObjectId(bookId)) {
    throw new Error('Invalid book id.');
  }

  return BookCopy.find({ bookId });
}

export { createBookCopy, getBookCopies };