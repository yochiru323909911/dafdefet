import Joi from 'joi';
import { objectId } from '../../middleware/validate.middleware.js';

export const createBookCopySchema = Joi.object({
  bookId: objectId.required(),
  condition: Joi.string().valid('new', 'good', 'fair', 'poor').optional(),
});

export const bookCopyQuerySchema = Joi.object({
  bookId: objectId.required(),
});

export const bookCopyIdParamsSchema = Joi.object({
  id: objectId.required(),
});