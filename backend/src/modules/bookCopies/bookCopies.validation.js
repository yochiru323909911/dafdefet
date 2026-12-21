import Joi from 'joi';
import { objectId } from '../../middleware/validate.middleware.js';

export const createBookCopySchema = Joi.object({
  condition: Joi.string().valid('new', 'good', 'fair', 'poor').optional(),
});

export const bookCopyParamsSchema = Joi.object({
  id: objectId.required(),
});