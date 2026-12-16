const { createBook, getBooks } = require('./books.service');

async function createBookHandler(request, response) {
  try {
    const title = typeof request.body?.title === 'string'
      ? request.body.title.trim()
      : '';

    if (!title) {
      return response.status(400).json({
        message: 'Book title is required.',
      });
    }

    const book = await createBook({
      ...request.body,
      title,
    });

    return response.status(201).json(book);
  } catch (error) {
    if (error.name === 'ValidationError') {
      return response.status(400).json({
        message: error.message,
      });
    }

    console.error('Failed to create book:', error);
    return response.status(500).json({
      message: 'Failed to create book.',
    });
  }
}

async function getBooksHandler(request, response) {
  try {
    const books = await getBooks();
    return response.status(200).json(books);
  } catch (error) {
    console.error('Failed to fetch books:', error);
    return response.status(500).json({
      message: 'Failed to fetch books.',
    });
  }
}

module.exports = { createBookHandler, getBooksHandler };