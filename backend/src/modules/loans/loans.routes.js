import express from 'express'
import authMiddleware from '../../middleware/auth.middleware.js'
import {getMyBorrowings,getMylents,pickupBook,returnBook,cancelLoan} from './loans.controller.js'
import { validateLoanId } from './loans.validation.js'
import {validate} from '../../middleware/validate.middleware.js'
const router=express.Router()
router.get('/myBorrowed',authMiddleware,getMyBorrowings)
router.get('/myLent',authMiddleware,getMylents)
router.patch('/:id/pickup',authMiddleware,validate(validateLoanId,"params"),pickupBook)
router.patch('/:id/return',authMiddleware,validate(validateLoanId,"params"),returnBook)
router.patch('/:id/cancel',authMiddleware,validate(validateLoanId,"params"),cancelLoan)
export default router