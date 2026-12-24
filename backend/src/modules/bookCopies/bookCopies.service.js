import mongoose from 'mongoose';
import Book from '../../models/Book.js';
import BookCopy from '../../models/BookCopy.js';
import Loan from '../../models/Loan.js';
import User from '../../models/User.js';

function hasValidPickupLocation(pickupLocation) {
  const coordinates = pickupLocation?.coordinates?.coordinates;
  return (
    typeof pickupLocation?.city === 'string' &&
    pickupLocation.city.trim().length > 0 &&
    typeof pickupLocation?.street === 'string' &&
    pickupLocation.street.trim().length > 0 &&
    typeof pickupLocation?.houseNumber === 'string' &&
    pickupLocation.houseNumber.trim().length > 0 &&
    pickupLocation.coordinates?.type === 'Point' &&
    Array.isArray(coordinates) &&
    coordinates.length === 2 &&
    Number.isFinite(coordinates[0]) &&
    Number.isFinite(coordinates[1]) &&
    coordinates[0] >= -180 &&
    coordinates[0] <= 180 &&
    coordinates[1] >= -90 &&
    coordinates[1] <= 90
  );
}

async function createBookCopy(bookId, copyData = {}) {
  if (!mongoose.isValidObjectId(bookId)) {
    throw new Error('Invalid book id.');
  }
  if (!mongoose.isValidObjectId(copyData.ownerId)) {
    throw new Error('Valid owner is required.');
  }

  const book = await Book.findById(bookId).lean();
  if (!book) {
    throw new Error('Book not found.');
  }

  const owner = await User.findById(copyData.ownerId)
    .select('pickupLocation +pickupLocationGeocodedAt')
    .lean();
  if (
    !owner ||
    !(owner.pickupLocationGeocodedAt instanceof Date) ||
    !Number.isFinite(owner.pickupLocationGeocodedAt.getTime()) ||
    !hasValidPickupLocation(owner.pickupLocation)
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
      select: 'title author category genre',
      populate: [
        { path: 'category', select: 'name' },
        { path: 'genre', select: 'name' },
      ],
    })
    .lean();

  return copies.map(({ bookId, ...copy }) => ({
    ...copy,
    book: bookId,
  }));
}

export { createBookCopy, getBookCopies, getBooksByOwner };