import { Router } from 'express';
import { createBookHandler, getBookByIdHandler, getBooksHandler } from './books.controller.js';

const router = Router();

router.post('/', createBookHandler);

router.get('/', getBooksHandler);

router.get('/:id', getBookByIdHandler);

export default router;