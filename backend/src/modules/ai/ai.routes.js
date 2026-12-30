import { Router } from 'express';
import { searchBooks } from './ai.controller.js';

const router = Router();

router.post('/search', searchBooks);

export default router;