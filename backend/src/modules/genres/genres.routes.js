import { Router } from 'express';
import { getGenresHandler } from './genres.controller.js';

const router = Router();

router.get('/', getGenresHandler);

export default router;
