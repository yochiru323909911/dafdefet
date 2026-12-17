import express from 'express'
import authMiddleware from '../../middleware/auth.middleware.js'
import {addLoanRequest,getMyLoanRequests,getReceivedRequests,approveLoanRequest,rejectLoanRequest,cancelLoanRequest} from './loanRequests.controller.js'
const router=express.Router()
//in the app:app.use(routerLoanRequsts,'/loan-request')
router.post('/',authMiddleware,addLoanRequest)
router.get('/my',authMiddleware,getMyLoanRequests)
router.get('/received',authMiddleware,getReceivedRequests)
router.patch('/:id/approve',authMiddleware,approveLoanRequest)
router.patch('/:id/reject',authMiddleware,rejectLoanRequest)
router.patch('/:id/cancel',authMiddleware,cancelLoanRequest)
export default router