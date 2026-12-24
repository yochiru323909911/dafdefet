import Book from '../../models/Book.js';
import BookCopy from '../../models/BookCopy.js';
import mongoose from 'mongoose';
import Category from '../../models/Category.js';
import Genre from '../../models/Genre.js';
import { deleteBookCover, saveBookCover } from '../../services/imageStorage.service.js';

function escapeRegex(value) {
  return value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

async function createBook(bookData, coverFile) {
  if (!mongoose.isValidObjectId(bookData.category)) {
    throw new Error('Valid category is required.');
  }
  if (!mongoose.isValidObjectId(bookData.genre)) {
    throw new Error('Valid genre is required.');
  }

  const [category, genre] = await Promise.all([
    Category.findById(bookData.category),
    Genre.findById(bookData.genre),
  ]);
  if (!category) {
    throw new Error('Category not found.');
  }
  if (!genre) {
    throw new Error('Genre not found.');
  }

  const imageUrl = coverFile
    ? await saveBookCover(coverFile)
    : bookData.imageUrl;

  let book;
  try {
    book = await Book.create({ ...bookData, imageUrl });
  } catch (error) {
    if (coverFile && imageUrl) {
      try {
        await deleteBookCover(imageUrl);
      } catch (cleanupError) {
        console.error('Failed to remove an unused book cover:', cleanupError);
      }
    }
    throw error;
  }
  return Book.findById(book._id).populate('category genre');
}

async function getBooks(filters = {}) {
  // Exclude books removed by Admin from the catalog
  const query = { isDeleted: false };

  if (typeof filters.search === 'string' && filters.search.trim()) {
    query.title = new RegExp(escapeRegex(filters.search.trim()), 'i');
  }

  if (typeof filters.title === 'string' && filters.title.trim()) {
    query.title = new RegExp(`^${escapeRegex(filters.title.trim())}$`, 'i');
  }

  if (typeof filters.author === 'string' && filters.author.trim()) {
    query.author = new RegExp(`^${escapeRegex(filters.author.trim())}$`, 'i');
  }

  const books = await Book.find(query).populate('category genre');
  if (!filters.includeCopies || books.length === 0) {
    return books;
  }

  const copies = await BookCopy.find({
    bookId: { $in: books.map((book) => book._id) },
  })
    .select('bookId availabilityStatus OwnerId')
    .populate('OwnerId', 'fullName city address.street address.houseNumber')
    .lean();
  const summariesByBookId = new Map();

  for (const copy of copies) {
    const bookId = copy.bookId.toString();
    let summary = summariesByBookId.get(bookId);
    if (!summary) {
      summary = {
        totalCopies: 0,
        statusCounts: {},
        locations: new Map(),
      };
      summariesByBookId.set(bookId, summary);
    }

    summary.totalCopies += 1;
    const status = copy.availabilityStatus || 'unavailable';
    summary.statusCounts[status] = (summary.statusCounts[status] || 0) + 1;

    const owner = copy.OwnerId;
    const city = owner?.city || '';
    const street = owner?.address?.street || '';
    const houseNumber = owner?.address?.houseNumber || '';
    const locationKey = city || street || houseNumber
      ? `${city}|${street}|${houseNumber}`.toLowerCase()
      : `owner:${owner?._id?.toString() || 'unknown'}`;
    let location = summary.locations.get(locationKey);
    if (!location) {
      location = {
        city,
        address: { street, houseNumber },
        copyCount: 0,
        statusCounts: {},
        lenders: new Map(),
      };
      summary.locations.set(locationKey, location);
    }
    location.copyCount += 1;
    location.statusCounts[status] = (location.statusCounts[status] || 0) + 1;

    if (owner) {
      const ownerId = owner._id.toString();
      let lender = location.lenders.get(ownerId);
      if (!lender) {
        lender = {
          fullName: owner.fullName || 'משאיל',
          copyCount: 0,
          statusCounts: {},
        };
        location.lenders.set(ownerId, lender);
      }
      lender.copyCount += 1;
      lender.statusCounts[status] = (lender.statusCounts[status] || 0) + 1;
    }
  }

  return books.map((book) => {
    const summary = summariesByBookId.get(book._id.toString());
    return {
      ...(typeof book.toObject === 'function' ? book.toObject() : book),
      copySummary: {
        totalCopies: summary?.totalCopies || 0,
        statusCounts: summary?.statusCounts || {},
        locations: [...(summary?.locations.values() || [])].map((location) => ({
          ...location,
          lenders: [...location.lenders.values()],
        })),
      },
    };
  });
}

async function getBookById(bookId) {
  if (!mongoose.isValidObjectId(bookId)) {
    return null;
  }
  // Prevent access to books removed by Admin
  return Book.findOne({
    _id: bookId,
    isDeleted: false
}).populate('category genre');
}

export { createBook, getBooks, getBookById };