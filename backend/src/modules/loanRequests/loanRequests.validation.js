import Joi from 'joi'
export const addRequest=Joi.object({
    bookCopyId:Joi.string().hex().length(24).required()    
})
export const idRequest=Joi.object({
    id:Joi.string().hex().length(24).required()    
})
