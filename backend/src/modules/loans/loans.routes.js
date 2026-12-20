import express from 'express'
import authMiddleware from '../../middleware/auth.middleware.js'
import {getMyBorrowings,getMylents,pickupBook,returnBook,cancelLoan} from './loans.controller.js'
const router=express.Router()
router.get('/myBorrowed',authMiddleware,getMyBorrowings)
router.get('/myLent',authMiddleware,getMylents)
router.patch('/:id/pickup',authMiddleware,pickupBook)
router.patch('/:id/return',authMiddleware,returnBook)
router.patch('/:id/cancel',authMiddleware,cancelLoan)
export default router