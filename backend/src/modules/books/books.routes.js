
import { Router } from 'express';
import {
  createBookHandler,
  getBookByIdHandler,
  getBookMapHandler,
  getBooksHandler,
  searchGoogleBooksHandler,
} from './books.controller.js';
import validate from '../../middleware/validate.middleware.js';
import {
  bookIdParamsSchema,
  bookMapQuerySchema,
  createBookSchema,
  getBooksQuerySchema,
} from './books.validation.js';
import authMiddleware from '../../middleware/auth.middleware.js';
import { uploadBookCover } from '../../middleware/upload.middleware.js';

const router = Router();

router.post('/', authMiddleware, uploadBookCover, validate(createBookSchema), createBookHandler);

router.get('/', validate(getBooksQuerySchema, 'query'), getBooksHandler);

router.get('/map', validate(bookMapQuerySchema, 'query'), getBookMapHandler);

router.get('/google-search', searchGoogleBooksHandler);

router.get('/:id', validate(bookIdParamsSchema, 'params'), getBookByIdHandler);

export default router;