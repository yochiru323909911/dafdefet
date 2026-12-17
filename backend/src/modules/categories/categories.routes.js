import { Router } from 'express';
import { getCategoriesHandler } from './categories.controller.js';

const router = Router();

router.get('/', getCategoriesHandler);

export default router;
