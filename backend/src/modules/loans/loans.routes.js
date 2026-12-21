import express from 'express'
import authMiddleware from '../../middleware/auth.middleware.js'
import {getMyBorrowed,getMylents,pickupBook,returnBook} from './loans.controller'
const router=express.Router()
//in the app:app.use(routerLoans,'/loans')
router.get('/myBorrowed',authMiddleware,getMyBorrowed)
router.get('/myLent',authMiddleware,getMylents)
router.patch('/:id/pickup',authMiddleware,pickupBook)
router.patch('/:id/return',authMiddleware,returnBook)