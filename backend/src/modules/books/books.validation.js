import Joi from 'joi';
import { objectId } from '../../middleware/validate.middleware.js';

export const createBookSchema = Joi.object({
  title: Joi.string().trim().min(1).max(200).required(),
  author: Joi.string().trim().min(1).max(100).required(),
  imageUrl: Joi.string().trim().uri({ scheme: ['http', 'https'] }).max(2048).optional(),
  category: objectId.required(),
  genre: objectId.required(),
  description: Joi.string().trim().max(5000).optional(),
});

export const getBooksQuerySchema = Joi.object({
  search: Joi.string().trim().max(200).optional(),
  title: Joi.string().trim().max(200).optional(),
  author: Joi.string().trim().max(100).optional(),
  includeCopies: Joi.boolean().optional(),
});

const objectIdList = Joi.array()
  .items(objectId)
  .single()
  .unique()
  .max(100)
  .optional();

export const bookMapQuerySchema = Joi.object({
  search: Joi.string().trim().max(200).optional(),
  title: Joi.string().trim().max(200).optional(),
  author: Joi.string().trim().max(100).optional(),
  categories: objectIdList,
  genres: objectIdList,
  onlyAvailable: Joi.boolean().optional(),
  sortBy: Joi.string().valid('title', 'author', 'latest').optional(),
}).unknown(false);

export const bookIdParamsSchema = Joi.object({
  id: objectId.required(),
});