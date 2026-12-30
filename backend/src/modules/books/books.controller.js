
import {
  createBook,
  getBookById,
  getBookMapLocations,
  getBooks,
  searchGoogleBooks,
} from './books.service.js';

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

    if (!request.body?.category) {
      return response.status(400).json({
        message: 'Category is required.',
      });
    }

    if (!request.body?.genre) {
      return response.status(400).json({
        message: 'Genre is required.',
      });
    }

    const bookData = {
      ...request.body,
      title,
    };
    const book = request.file
      ? await createBook(bookData, request.file)
      : await createBook(bookData);

    return response.status(201).json(book);
  } catch (error) {
    if (error.name === 'ValidationError') {
      return response.status(400).json({
        message: error.message,
      });
    }
    if (error.status === 400) {
      return response.status(400).json({ message: error.message });
    }
    if (
      error.message === 'Valid category is required.' ||
      error.message === 'Valid genre is required.' ||
      error.message === 'Category not found.' ||
      error.message === 'Genre not found.'
    ) {
      return response.status(400).json({ message: error.message });
    }

    console.error('Failed to create book:', error);
    return response.status(500).json({
      message: 'Failed to create book.',
    });
  }
}

async function getBooksHandler(request, response) {
  try {
    const books = await getBooks(request.query);
    return response.status(200).json(books);
  } catch (error) {
    console.error('Failed to fetch books:', error);
    return response.status(500).json({
      message: 'Failed to fetch books.',
    });
  }
}

async function getBookMapHandler(request, response) {
  try {
    const locations = await getBookMapLocations(request.query);
    return response.status(200).json({ locations });
  } catch (error) {
    console.error('Failed to fetch book map locations:', error);
    return response.status(500).json({
      message: 'Failed to fetch book map locations.',
    });
  }
}

async function getBookByIdHandler(request, response) {
  try {
    const book = await getBookById(request.params.id);
    if (!book) {
      return response.status(404).json({ message: 'Book not found.' });
    }
    return response.status(200).json(book);
  } catch (error) {
    console.error('Failed to fetch book:', error);
    return response.status(500).json({ message: 'Failed to fetch book.' });
  }
}

async function searchGoogleBooksHandler(request, response) {
  try {
    const searchTerm = typeof request.query.search === 'string'
      ? request.query.search.trim()
      : '';

    if (!searchTerm) {
      return response.status(400).json({
        message: 'Search term is required.',
      });
    }

    const books = await searchGoogleBooks(searchTerm);
    return response.status(200).json(books);
  } catch (error) {
    console.error('Failed to search Google Books:', error.message);

    return response.status(error.status || 500).json({
      message: error.status === 502
        ? 'חיפוש הספרים ב-Google Books נכשל. נסי שוב מאוחר יותר.'
        : 'לא ניתן לבצע חיפוש ב-Google Books כרגע.',
    });
  }
}

export {
  createBookHandler,
  getBooksHandler,
  getBookMapHandler,
  getBookByIdHandler,
  searchGoogleBooksHandler,
};