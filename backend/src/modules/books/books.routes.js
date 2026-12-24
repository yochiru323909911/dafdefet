import { Router } from 'express';
import { createBookHandler, getBookByIdHandler, getBooksHandler } from './books.controller.js';
import validate from '../../middleware/validate.middleware.js';
import { bookIdParamsSchema, createBookSchema, getBooksQuerySchema } from './books.validation.js';
import authMiddleware from '../../middleware/auth.middleware.js';
import { uploadBookCover } from '../../middleware/upload.middleware.js';

const router = Router();

router.post('/', authMiddleware, uploadBookCover, validate(createBookSchema), createBookHandler);

router.get('/', validate(getBooksQuerySchema, 'query'), getBooksHandler);

router.get('/:id', validate(bookIdParamsSchema, 'params'), getBookByIdHandler);

export default router;