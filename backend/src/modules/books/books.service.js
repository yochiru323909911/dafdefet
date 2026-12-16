const Book = require('../../models/Book');

async function createBook(bookData) {
  return Book.create(bookData);
}

module.exports = { createBook };