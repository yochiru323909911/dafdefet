import Joi from 'joi'
export const validateAddToWaitList=Joi.object({
    bookCopyId:Joi.string().hex().length(24).required()    
})
export const validateWaitListId=Joi.object({
    id:Joi.string().hex().length(24).required()
})