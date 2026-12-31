import Joi from "joi";
import { objectId } from "../../middleware/validate.middleware.js";

// UPDATE PROFILE
export const updateProfileSchema = Joi.object({
  fullName: Joi.string()
    .trim()
    .min(2)
    .max(100),

  phone: Joi.string()
    .trim()
    .pattern(/^\+?[0-9\s()-]{7,20}$/),

  city: Joi.string()
    .trim()
    .max(100),

  address: Joi.object({
    street: Joi.string().trim().max(100),
    houseNumber: Joi.string().trim().max(20),
    apartment: Joi.string().trim().max(20),
    floor: Joi.string().trim().max(20),
    entrance: Joi.string().trim().max(20),
    notes: Joi.string().trim().max(300)
  }).min(1)
}).min(1).unknown(false);


// CHANGE PASSWORD
export const changePasswordSchema = Joi.object({
  currentPassword: Joi.string()
    .required(),

  newPassword: Joi.string()
    .min(8)
    .max(72)
    .required()
});


// PUBLIC USER PROFILE
export const publicUserProfileParamsSchema = Joi.object({
  userId: objectId.required()
});