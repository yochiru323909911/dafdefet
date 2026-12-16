import Book from '../../models/Book.js';

async function createBook(bookData) {
  return Book.create(bookData);
}

async function getBooks() {
  return Book.find();
}

export { createBook, getBooks };