import express from 'express'
import authMiddleware from '../../middleware/auth.middleware'
const router=express.Router()
//in the app:app.use(routerLoanRequsts,'/loan-request')
router.post('/',authMiddleware,addLoanRequest)
router.get('/my',authMiddleware,getMyLoanRequests)
router.get('/received',authMiddleware,addLoanRequest)
router.patch('/:id/approve',approveLoanRequest)
router.patch('/:id/reject',rejectLoanRequest)
router.patch('/:id/cancel',cancelLoanRequest)