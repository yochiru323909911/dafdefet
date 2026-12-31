import Book from '../../models/Book.js';
import BookCopy from '../../models/BookCopy.js';
import User from '../../models/User.js';
import mongoose from 'mongoose';
import Category from '../../models/Category.js';
import Genre from '../../models/Genre.js';
import { deleteBookCover, saveBookCover } from '../../services/imageStorage.service.js';
import {
  isValidPickupAddress,
  isValidPickupLocation,
} from '../../utils/pickupLocation.js';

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
//get books 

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
  // Additional filters for AI search
if (filters.categoryId) {
  query.category = filters.categoryId;
}

if (filters.genreId) {
  query.genre = filters.genreId;
}

if (typeof filters.minRating === 'number') {
  query.rating = { $gte: filters.minRating };
}

if (filters.availableOnly === true) {
  const availableBookIds = await BookCopy.distinct('bookId', {
    availabilityStatus: 'available',
  });

  if (availableBookIds.length === 0) {
    return [];
  }

  query._id = { $in: availableBookIds };
}

  const books = await Book.find(query).populate('category genre');
  if (!filters.includeCopies || books.length === 0) {
    return books;
  }

  const copies = await BookCopy.find({
    bookId: { $in: books.map((book) => book._id) },
  })
    .select('bookId availabilityStatus OwnerId')
    .populate('OwnerId', 'fullName city address.street address.houseNumber lenderRating')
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
          lenderRating: owner.lenderRating || 0,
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



function normalizeIdList(value) {
  if (value === undefined) {
    return [];
  }
  return Array.isArray(value) ? value : [value];
}

function sortMapBooks(books, sortBy) {
  return [...books].sort((left, right) => {
    if (sortBy === 'author') {
      return (left.author || '').localeCompare(right.author || '', 'he');
    }
    if (sortBy === 'latest') {
      return new Date(right.createdAt || 0) - new Date(left.createdAt || 0);
    }
    return (left.title || '').localeCompare(right.title || '', 'he');
  });
}

async function getBookMapLocations(filters = {}) {
  const query = {};

  if (typeof filters.search === 'string' && filters.search.trim()) {
    const search = new RegExp(escapeRegex(filters.search.trim()), 'i');
    query.$or = [{ title: search }, { author: search }];
  }
  if (typeof filters.title === 'string' && filters.title.trim()) {
    query.title = new RegExp(`^${escapeRegex(filters.title.trim())}$`, 'i');
  }
  if (typeof filters.author === 'string' && filters.author.trim()) {
    query.author = new RegExp(`^${escapeRegex(filters.author.trim())}$`, 'i');
  }

  const categories = normalizeIdList(filters.categories);
  const genres = normalizeIdList(filters.genres);
  if (categories.length) {
    query.category = { $in: categories };
  }
  if (genres.length) {
    query.genre = { $in: genres };
  }

  const filteredBooks = await Book.find(query)
    .select('_id title author createdAt')
    .lean();
  if (!filteredBooks.length) {
    return [];
  }

  const sortedBooks = sortMapBooks(filteredBooks, filters.sortBy);
  const booksById = new Map(
    sortedBooks.map((book) => [book._id.toString(), book])
  );
  const copies = await BookCopy.find({
    bookId: { $in: sortedBooks.map((book) => book._id) },
    availabilityStatus: 'available',
  })
    .select('bookId OwnerId')
    .lean();
  const ownerIds = [...new Set(
    copies
      .map((copy) => copy.OwnerId?.toString())
      .filter(Boolean)
  )];
  if (!ownerIds.length) {
    return [];
  }

  const owners = await User.find({
    _id: { $in: ownerIds },
    isDeleted: false,
    city: { $type: 'string' },
    'address.street': { $type: 'string' },
    'address.houseNumber': { $type: 'string' },
    pickupLocationGeocodedAt: { $type: 'date' },
    'pickupLocation.type': 'Point',
  })
    .select('fullName city address pickupLocation +pickupLocationGeocodedAt')
    .lean();
  const validOwnersById = new Map(
    owners
      .filter((owner) =>
        owner.pickupLocationGeocodedAt instanceof Date &&
        Number.isFinite(owner.pickupLocationGeocodedAt.getTime()) &&
        isValidPickupAddress(owner) &&
        isValidPickupLocation(owner.pickupLocation)
      )
      .map((owner) => [owner._id.toString(), owner])
  );

  const locationsByOwnerId = new Map();
  for (const copy of copies) {
    const ownerId = copy.OwnerId?.toString();
    const bookId = copy.bookId?.toString();
    const owner = validOwnersById.get(ownerId);
    const book = booksById.get(bookId);
    if (!owner || !book) {
      continue;
    }

    let location = locationsByOwnerId.get(ownerId);
    if (!location) {
      const [longitude, latitude] = owner.pickupLocation.coordinates;
      location = {
        ownerId,
        ownerName: owner.fullName,
        coordinates: { longitude, latitude },
        booksById: new Map(),
      };
      locationsByOwnerId.set(ownerId, location);
    }

    let mapBook = location.booksById.get(bookId);
    if (!mapBook) {
      mapBook = {
        bookId,
        title: book.title,
        availableCopies: 0,
      };
      location.booksById.set(bookId, mapBook);
    }
    mapBook.availableCopies += 1;
  }

  const sortOrderByBookId = new Map(
    sortedBooks.map((book, index) => [book._id.toString(), index])
  );
  return [...locationsByOwnerId.values()].map((location) => ({
    ownerId: location.ownerId,
    ownerName: location.ownerName,
    coordinates: location.coordinates,
    books: [...location.booksById.values()].sort(
      (left, right) =>
        sortOrderByBookId.get(left.bookId) - sortOrderByBookId.get(right.bookId)
    ),
  }));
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

async function searchGoogleBooks(searchTerm) {
  const term = typeof searchTerm === 'string' ? searchTerm.trim() : '';

  if (!term) {
    return [];
  }

  const apiKey = process.env.GOOGLE_BOOKS_API_KEY;

  if (!apiKey) {
    throw new Error('Google Books API key is not configured.');
  }

  const params = new URLSearchParams({
    q: `intitle:${term}`,
    maxResults: '10',
    orderBy: 'relevance',
    printType: 'books',
    key: apiKey,
  });

  const response = await fetch(
    `https://www.googleapis.com/books/v1/volumes?${params.toString()}`
  );

  const data = await response.json().catch(() => null);

  if (!response.ok) {
    const error = new Error(
      data?.error?.message || 'Google Books search failed.'
    );
    error.status = 502;
    throw error;
  }

  return (data?.items || []).map((item) => {
    const volumeInfo = item.volumeInfo || {};

    return {
      googleBooksId: item.id,
      title: volumeInfo.title || '',
      author: (volumeInfo.authors || []).join(', '),
      description: volumeInfo.description || '',
      imageUrl: volumeInfo.imageLinks?.thumbnail || '',
      categories: volumeInfo.categories || [],
      publisher: volumeInfo.publisher || '',
      publishedDate: volumeInfo.publishedDate || '',
    };
  });
}

export {
  createBook,
  getBooks,
  getBookMapLocations,
  getBookById,
  searchGoogleBooks,
};
