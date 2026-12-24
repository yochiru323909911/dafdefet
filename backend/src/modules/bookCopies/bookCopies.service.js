import mongoose from 'mongoose';
import Book from '../../models/Book.js';
import BookCopy from '../../models/BookCopy.js';
import Loan from '../../models/Loan.js';

async function createBookCopy(bookId, copyData = {}) {
  if (!mongoose.isValidObjectId(bookId)) {
    throw new Error('Invalid book id.');
  }
  if (!mongoose.isValidObjectId(copyData.ownerId)) {
    throw new Error('Valid owner is required.');
  }

  // Prevent adding copies to books removed by Admin
  const book = await Book.findOne({
    _id: bookId,
    isDeleted: false
  }).lean();

  if (!book) {
    throw new Error('Book not found.');
  }

  const copy = {
    bookId,
    condition: copyData.condition || 'good',
    availabilityStatus: 'available',
  };

  copy.OwnerId = copyData.ownerId;

  return BookCopy.create(copy);
}

async function getBookCopies(bookId) {
  if (!mongoose.isValidObjectId(bookId)) {
    throw new Error('Invalid book id.');
  }

  // Hide copies of books removed by Admin
  const book = await Book.findOne({
    _id: bookId,
    isDeleted: false
  }).select('_id').lean();

  if (!book) {
    return [];
  }

  const copies = await BookCopy.find({ bookId })
    .populate('OwnerId', 'fullName city address')
    .lean();
  const lendersById = new Map();
  for (const copy of copies) {
    const lenderId = copy.OwnerId?._id;
    if (lenderId) {
      lendersById.set(lenderId.toString(), lenderId);
    }
  }
  const lenderIds = [...lendersById.values()];

  const completedLoans = lenderIds.length
    ? await Loan.aggregate([
      {
        $match: {
          lenderId: { $in: lenderIds },
          status: 'Returned',
        },
      },
      {
        $group: {
          _id: '$lenderId',
          completedLoansCount: { $sum: 1 },
        },
      },
    ])
    : [];
  const completedLoansByLender = new Map(
    completedLoans.map((item) => [item._id.toString(), item.completedLoansCount]),
  );

  return copies.map((copy) => {
    if (!copy.OwnerId) {
      return copy;
    }

    return {
      ...copy,
      OwnerId: {
        ...copy.OwnerId,
        rating: null,
        completedLoansCount:
          completedLoansByLender.get(copy.OwnerId._id.toString()) || 0,
      },
    };
  });
}

async function getBooksByOwner(ownerId) {
  if (!mongoose.isValidObjectId(ownerId)) {
    throw new Error('Invalid owner id.');
  }

  const copies = await BookCopy.find({ OwnerId: ownerId })
    .populate({
      path: 'bookId',
      match: { isDeleted: false },
      select: 'title author category genre',
      populate: [
        { path: 'category', select: 'name' },
        { path: 'genre', select: 'name' },
      ],
    })
    .lean();

  // Exclude copies belonging to books removed by Admin
  const activeCopies = copies.filter((copy) => copy.bookId);

  return activeCopies.map(({ bookId, ...copy }) => ({
    ...copy,
    book: bookId,
  }));
}

export { createBookCopy, getBookCopies, getBooksByOwner };