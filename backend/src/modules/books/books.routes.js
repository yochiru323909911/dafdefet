import { Router } from 'express';
import { createBookHandler, getBookByIdHandler, getBooksHandler } from './books.controller.js';
import validate from '../../middleware/validate.middleware.js';
import { bookIdParamsSchema, createBookSchema, getBooksQuerySchema } from './books.validation.js';

const router = Router();

router.post('/', validate(createBookSchema), createBookHandler);

router.get('/', validate(getBooksQuerySchema, 'query'), getBooksHandler);

router.get('/:id', validate(bookIdParamsSchema, 'params'), getBookByIdHandler);

export default router;