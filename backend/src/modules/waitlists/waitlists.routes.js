import express from 'express'
import authMiddleware from '../../middleware/auth.middleware.js'
import {getMyWaitList,addToWaitList,removeFromWaitList} from './waitlists.controller.js'
import {validateAddToWaitList,validateWaitListId} from './waitlists.validation.js'
import {validate} from '../../middleware/validate.middleware.js'
const router=express.Router()
router.get('/my',authMiddleware,getMyWaitList)
router.post('/',authMiddleware,validate(validateAddToWaitList,"body"),addToWaitList)
router.patch('/:id/remove',authMiddleware,validate(validateWaitListId,"params"),removeFromWaitList)
export default router