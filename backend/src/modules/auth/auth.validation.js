
import Joi from "joi";
import { pickupLocationSchema } from "../../utils/pickupLocation.validation.js";


export const registerSchema = Joi.object({
  fullName: Joi.string()
    .trim()
    .min(2)
    .max(100)
    .required(),

  email: Joi.string()
    .trim()
    .email()
    .lowercase()
    .required(),

  password: Joi.string()
    .min(8)
    .max(72)
    .required(),

  phone: Joi.string()
    .trim()
    .pattern(/^\+?[0-9\s()-]{7,20}$/)
    .required(),

  city: Joi.string()
    .trim()
    .max(100)
    .required(),

  address: Joi.object({
    street: Joi.string().trim().max(100).required(),
    houseNumber: Joi.string().trim().max(20).required(),
    apartment: Joi.string().trim().max(20),
    floor: Joi.string().trim().max(20),
    entrance: Joi.string().trim().max(20),
    notes: Joi.string().trim().max(300)
  }).required(),

  pickupLocation: pickupLocationSchema
});


export const loginSchema = Joi.object({
  email: Joi.string()
    .trim()
    .email()
    .lowercase()
    .required(),

  password: Joi.string()
    .required()
});



export const verifyEmailSchema = Joi.object({
  token: Joi.string()
    .required()
});



export const resendVerificationSchema = Joi.object({
  email: Joi.string()
    .trim()
    .email()
    .lowercase()
    .required()
});


export const forgotPasswordSchema = resendVerificationSchema;


export const resetPasswordSchema = Joi.object({
  token: Joi.string()
    .required(),

  newPassword: Joi.string()
    .min(8)
    .max(72)
    .required()
});

