
import {
  createBookCopy,
  deleteBookCopy,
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
    console.log("getBooksByOwnerHandler")
    const userId = request.user.userId;
    console.log("userId", userId);
    const userBooks = await getBooksByOwner(userId);
    return response.status(200).json(userBooks);
  } catch (error) {
    console.error('Failed to fetch owned book copies:', error);
    const body = { message: 'Failed to fetch owned book copies.' };
    if (process.env.DEBUG_API_ERRORS === 'true') {
      body.details = error instanceof Error ? error.message : String(error);
    }
    return response.status(500).json(body);
  }
}

async function deleteBookCopyHandler(request, response) {
  try {
    await deleteBookCopy(request.user.userId, request.params.id);
    return response.status(204).end();
  } catch (error) {
    console.error('Failed to delete owned book copy:', error);
    return response.status(error.status || 500).json({
      message: error.message || 'Failed to delete book copy.',
    });
  }
}

export {
  createBookCopyHandler,
  deleteBookCopyHandler,
  getBookCopiesHandler,
  getBooksByOwnerHandler,
};