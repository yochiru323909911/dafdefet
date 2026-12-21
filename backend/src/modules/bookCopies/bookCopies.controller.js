
import { createBookCopy, getBookCopies } from './bookCopies.service.js';

async function createBookCopyHandler(request, response) {
  try {
    console.log('createBookCopyHandler request.params', request.params);
    const bookId = request.params.id || request.params.bookId;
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
    const bookId = request.params.id || request.params.bookId;
    const bookCopies = await getBookCopies(bookId);
    return response.status(200).json(bookCopies);
  } catch (error) {
    if (error.name === 'CastError') {
      return response.status(400).json({ message: 'Invalid book id.' });
    } 
    return response.status(400).json({ message: error.message });
  }
}

export { createBookCopyHandler, getBookCopiesHandler };