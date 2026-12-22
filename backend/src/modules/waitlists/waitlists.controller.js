import * as waitListServices from './waitlists.service.js'
export const getMyWaitList=async(req,res)=>{
try{
    const userId=req.user.userId
   const waitLists=await waitListServices.getMyWaitList(userId)
   res.status(200).json(waitLists)
}
catch(err){
   res.status(err.status||500).json({message:err.message})
}
}
export const addToWaitList=async(req,res)=>{
try{
  const userId=req.user.userId
  const {bookCopyId}=req.body
   const waitList=await waitListServices.addToWaitList(userId,bookCopyId)
   res.status(201).json(waitList)
}
catch(err){
         res.status(err.status||500).json({message:err.message})
}
}
export const removeFromWaitList=async(req,res)=>{
try{
  const userId=req.user.userId
  const {id}=req.params
   const waitList=await waitListServices.removeFromWaitList(userId,id)
   res.status(200).json(waitList)
}
catch(err){
         res.status(err.status||500).json({message:err.message})
}
}