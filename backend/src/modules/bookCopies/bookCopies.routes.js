import { Router } from 'express';
import { createBookCopyHandler } from './bookCopies.controller.js';

const router = Router({ mergeParams: true });

router.post('/', createBookCopyHandler);

export default router;
