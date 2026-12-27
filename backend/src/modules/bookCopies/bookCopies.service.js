
import mongoose from 'mongoose';
import Book from '../../models/Book.js';
import BookCopy from '../../models/BookCopy.js';
import Category from '../../models/Category.js';
import Genre from '../../models/Genre.js';
import Loan from '../../models/Loan.js';
import User from '../../models/User.js';
import {
  isValidPickupAddress,
  isValidPickupLocation,
} from '../../utils/pickupLocation.js';
import LoanRequest from '../../models/LoanRequest.js';
import ApiError from '../../utils/ApiError.js';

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
    isDeleted: false,
  }).lean();

  if (!book) {
    throw new Error('Book not found.');
  }

  const owner = await User.findById(copyData.ownerId)
    .select('city address pickupLocation +pickupLocationGeocodedAt')
    .lean();
  if (
    !owner ||
    !(owner.pickupLocationGeocodedAt instanceof Date) ||
    !Number.isFinite(owner.pickupLocationGeocodedAt.getTime()) ||
    !isValidPickupAddress(owner) ||
    !isValidPickupLocation(owner.pickupLocation)
  ) {
    throw new Error(
      'A verified pickup location is required before offering a book.',
    );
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
    isDeleted: false,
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
    completedLoans.map((item) => [
      item._id.toString(),
      item.completedLoansCount,
    ]),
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
      select: 'title author imageUrl coverUrl cover category genre',
    })
    .lean();

  // Exclude copies belonging to books removed by Admin
  const activeCopies = copies.filter((copy) => copy.bookId);

  const categoryIds = new Set();
  const genreIds = new Set();

  for (const { bookId } of activeCopies) {
    if (mongoose.isObjectIdOrHexString(bookId?.category)) {
      categoryIds.add(bookId.category.toString());
    }

    if (mongoose.isObjectIdOrHexString(bookId?.genre)) {
      genreIds.add(bookId.genre.toString());
    }
  }

  const [categories, genres] = await Promise.all([
    categoryIds.size
      ? Category.find({ _id: { $in: [...categoryIds] } })
        .select('name')
        .lean()
      : [],
    genreIds.size
      ? Genre.find({ _id: { $in: [...genreIds] } })
        .select('name')
        .lean()
      : [],
  ]);

  const categoriesById = new Map(
    categories.map((category) => [
      category._id.toString(),
      category,
    ]),
  );

  const genresById = new Map(
    genres.map((genre) => [
      genre._id.toString(),
      genre,
    ]),
  );

  const resolveReference = (reference, documentsById) => {
    if (mongoose.isObjectIdOrHexString(reference)) {
      return documentsById.get(reference.toString()) || reference;
    }

    if (typeof reference === 'string' && reference.trim()) {
      return { name: reference };
    }

    return reference;
  };

  return activeCopies.map(({ bookId, ...copy }) => ({
    ...copy,
    book: {
      ...bookId,
      category: resolveReference(bookId.category, categoriesById),
      genre: resolveReference(bookId.genre, genresById),
    },
  }));
}

async function deleteBookCopy(ownerId, copyId) {
  if (!mongoose.isValidObjectId(copyId)) {
    throw new ApiError('Invalid book copy id.', 400);
  }

  const copy = await BookCopy.findOne({
    _id: copyId,
    OwnerId: ownerId,
  }).lean();

  if (!copy) {
    throw new ApiError('Book copy not found.', 404);
  }

  const [activeLoan, activeRequest] = await Promise.all([
    Loan.findOne({
      bookCopyId: copyId,
      status: { $in: ['AwaitingPickup', 'Active'] },
    }).lean(),
    LoanRequest.findOne({
      bookCopyId: copyId,
      status: { $in: ['Pending', 'Approved'] },
    }).lean(),
  ]);

  if (activeLoan || activeRequest) {
    throw new ApiError(
      'לא ניתן למחוק עותק שיש עבורו בקשת השאלה או השאלה פעילה.',
      409,
    );
  }

  const deletedCopy = await BookCopy.findOneAndDelete({
    _id: copyId,
    OwnerId: ownerId,
  });

  if (!deletedCopy) {
    throw new ApiError('Book copy not found.', 404);
  }
}

export {
  createBookCopy,
  getBookCopies,
  getBooksByOwner,
  deleteBookCopy,
};
