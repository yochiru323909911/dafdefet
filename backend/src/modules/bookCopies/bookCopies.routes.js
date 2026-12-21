import { Router } from 'express';
import { createBookCopyHandler, getBookCopiesHandler } from './bookCopies.controller.js';
import validate from '../../middleware/validate.middleware.js';
import { bookCopyParamsSchema, createBookCopySchema } from './bookCopies.validation.js';

const router = Router({ mergeParams: true });

router.post('/', validate(bookCopyParamsSchema, 'params'), validate(createBookCopySchema), createBookCopyHandler);

router.get('/', validate(bookCopyParamsSchema, 'params'), getBookCopiesHandler);

export default router;
