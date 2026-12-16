import express from 'express'
import authMiddleware from '../../middleware/auth.middleware'
import {addLoanRequest,getMyLoanRequests,getReceivedRequests,approveLoanRequest,rejectLoanRequest,cancelLoanRequest} from './loanRequests.controller'
const router=express.Router()
//in the app:app.use(routerLoanRequsts,'/loan-request')
router.post('/',authMiddleware,addLoanRequest)
router.get('/my',authMiddleware,getMyLoanRequests)
router.get('/received',authMiddleware,getReceivedRequests)
router.patch('/:id/approve',authMiddleware,approveLoanRequest)
router.patch('/:id/reject',authMiddleware,rejectLoanRequest)
router.patch('/:id/cancel',authMiddleware,cancelLoanRequest)