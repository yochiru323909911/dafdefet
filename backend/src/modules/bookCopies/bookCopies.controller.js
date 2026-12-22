
import {
  createBookCopy,
  getBookCopies,
  getBooksByOwner,
} from './bookCopies.service.js';

async function createBookCopyHandler(request, response) {
  try {
    const { bookId } = request.body;
    const condition = request.body?.condition;
    const ownerId = request.user.userId;
    const bookCopy = await createBookCopy(bookId, {
      condition,
      ownerId,
    });
    return response.status(201).json(bookCopy);
  } catch (error) {
    if (error.name === 'CastError') {
      return response.status(400).json({ message: 'Invalid book id.' });
    }
    return response.status(400).json({ message: error.message });
  }
}

async function getBookCopiesHandler(request, response) {
  try {
    const { bookId } = request.query;
    const bookCopies = await getBookCopies(bookId);
    return response.status(200).json(bookCopies);
  } catch (error) {
    if (error.name === 'CastError') {
      return response.status(400).json({ message: 'Invalid book id.' });
    } 
    return response.status(400).json({ message: error.message });
  }
}

async function getBooksByOwnerHandler(request, response) {
  try {
    const userId = request.user.userId;
    const userBooks = await getBooksByOwner(userId);
    return response.status(200).json(userBooks);
  } catch (error) {
    console.error('Failed to fetch owned book copies:', error);
    return response.status(500).json({ message: 'Failed to fetch owned book copies.' });
  }
}

export { createBookCopyHandler, getBookCopiesHandler, getBooksByOwnerHandler };