import express from 'express'
import { authMiddleware } from '../../middleware/auth.middleware.js'
import {addLoanRequest,getMyLoanRequests,getReceivedRequests,approveLoanRequest,rejectLoanRequest,cancelLoanRequest} from './loanRequests.controller.js'
import { addRequest,idRequest } from './loanRequests.validation.js'
import { validate } from '../../middleware/validate.middleware.js'
const router=express.Router()
router.post('/',authMiddleware,validate(addRequest,"body"),addLoanRequest)
router.get('/my',authMiddleware,getMyLoanRequests)
router.get('/received',authMiddleware,getReceivedRequests)
router.patch('/:id/approve',authMiddleware,validate(idRequest,"params"),approveLoanRequest)
router.patch('/:id/reject',authMiddleware,validate(idRequest,"params"),rejectLoanRequest)
router.patch('/:id/cancel',authMiddleware,validate(idRequest,"params"),cancelLoanRequest)
export default router