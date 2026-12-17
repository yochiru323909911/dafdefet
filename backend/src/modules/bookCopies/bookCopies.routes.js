import { Router } from 'express';
import { createBookCopyHandler, getBookCopiesHandler } from './bookCopies.controller.js';

const router = Router({ mergeParams: true });

router.post('/', createBookCopyHandler);

router.get('/', getBookCopiesHandler);

export default router;
