const Book = require('../../models/Book');

async function createBook(bookData) {
  return Book.create(bookData);
}

async function getBooks() {
  return Book.find();
}

module.exports = { createBook, getBooks };