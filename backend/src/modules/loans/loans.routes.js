import express from 'express'
import authMiddleware from '../../middleware/auth.middleware'
const router=express.Router()
//in the app:app.use(routerLoans,'/loans')
router.get('/myBorrowed',authMiddleware,getMyBorrowed)
router.get('/myLent',authMiddleware,getMylents)
router.patch('/:id/pickup',pickupBook)
router.patch('/:id/return',returnBook)