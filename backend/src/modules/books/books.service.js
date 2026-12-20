import Book from '../../models/Book.js';
import mongoose from 'mongoose';
import Category from '../../models/Category.js';
import Genre from '../../models/Genre.js';

function escapeRegex(value) {
  return value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

async function createBook(bookData) {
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

  const book = await Book.create(bookData);
  return Book.findById(book._id).populate('category genre');
}

async function getBooks(filters = {}) {
  const query = {};

  if (typeof filters.search === 'string' && filters.search.trim()) {
    query.title = new RegExp(escapeRegex(filters.search.trim()), 'i');
  }

  if (typeof filters.title === 'string' && filters.title.trim()) {
    query.title = new RegExp(`^${escapeRegex(filters.title.trim())}$`, 'i');
  }

  if (typeof filters.author === 'string' && filters.author.trim()) {
    query.author = new RegExp(`^${escapeRegex(filters.author.trim())}$`, 'i');
  }

  return Book.find(query).populate('category genre');
}

async function getBookById(bookId) {
  if (!mongoose.isValidObjectId(bookId)) {
    return null;
  }
  return Book.findById(bookId).populate('category genre');
}

export { createBook, getBooks, getBookById };