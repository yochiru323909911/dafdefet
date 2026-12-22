import Joi from 'joi'
export const validateLoanId=Joi.object({
    id:Joi.string().hex().length(24).required()
})