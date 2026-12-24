import Joi from "joi";

export const pickupLocationSchema = Joi.object({
  city: Joi.string().trim().min(1).max(100).required(),
  street: Joi.string().trim().min(1).max(100).required(),
  houseNumber: Joi.string().trim().min(1).max(20).required()
})
  .unknown(false);
