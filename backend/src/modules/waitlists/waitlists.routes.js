import express from 'express'
import authMiddleware from '../../middleware/auth.middleware.js'
import {getMyWaitList,addToWaitList,removeFromWitList} from './waitlists.controller'
const router=express.Router()
//in the app:app.use(routerWaitList,'/waitList')
router.get('/my',authMiddleware,getMyWaitList)
router.post('/',authMiddleware,addToWaitList)
router.delete('/:id',authMiddleware,removeFromWitList)
