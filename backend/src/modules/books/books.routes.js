import { Router } from 'express';
import { createBookHandler, getBooksHandler } from './books.controller.js';

const router = Router();

router.post('/', createBookHandler);

router.get('/', getBooksHandler);

export default router;