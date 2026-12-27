import { Router } from 'express';
import {
  createBookCopyHandler,
  deleteBookCopyHandler,
  getBookCopiesHandler,
  getBooksByOwnerHandler,
} from './bookCopies.controller.js';
import validate from '../../middleware/validate.middleware.js';
import {
  bookCopyQuerySchema,
  bookCopyIdParamsSchema,
  createBookCopySchema,
} from './bookCopies.validation.js';
import authMiddleware from '../../middleware/auth.middleware.js';

const router = Router();

router.get('/mine', authMiddleware, getBooksByOwnerHandler);

router.post('/', authMiddleware, validate(createBookCopySchema), createBookCopyHandler);

router.delete('/:id', authMiddleware, validate(bookCopyIdParamsSchema, 'params'), deleteBookCopyHandler);

router.get('/', validate(bookCopyQuerySchema, 'query'), getBookCopiesHandler);

export default router;
