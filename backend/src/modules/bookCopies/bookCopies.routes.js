import { Router } from 'express';
import {
  createBookCopyHandler,
  getBookCopiesHandler,
  getBooksByOwnerHandler,
} from './bookCopies.controller.js';
import validate from '../../middleware/validate.middleware.js';
import {
  bookCopyQuerySchema,
  createBookCopySchema,
} from './bookCopies.validation.js';
import authMiddleware from '../../middleware/auth.middleware.js';

const router = Router();

router.get('/mine', authMiddleware, getBooksByOwnerHandler);

router.post('/', authMiddleware, validate(createBookCopySchema), createBookCopyHandler);

router.get('/', validate(bookCopyQuerySchema, 'query'), getBookCopiesHandler);

export default router;
