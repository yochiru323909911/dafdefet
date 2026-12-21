import { Router } from 'express';
import {
  createBookCopyHandler,
  getBookCopiesHandler,
} from './bookCopies.controller.js';
import validate from '../../middleware/validate.middleware.js';
import { bookCopyParamsSchema, createBookCopySchema } from './bookCopies.validation.js';
import authMiddleware from '../../middleware/auth.middleware.js';

const router = Router({ mergeParams: true });

router.post('/', authMiddleware, validate(bookCopyParamsSchema, 'params'), validate(createBookCopySchema), createBookCopyHandler);

router.get('/', validate(bookCopyParamsSchema, 'params'), getBookCopiesHandler);

export default router;
