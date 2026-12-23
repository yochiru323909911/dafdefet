import * as requestService from './loanRequests.service.js'
export const addLoanRequest=async(req,res)=>{
try{
    const userId=req.user.userId;
    const request=await requestService.createRequest(userId,req.body)
    res.status(201).json(request)
}
catch(error){
    res.status(error.status||500).json({message:error.message})
}
}
export const getMyLoanRequests=async(req,res)=>{    
try{
    const userId=req.user.userId;
    const myRequests=await requestService.getMyLoanRequests(userId)
    res.status(200).json(myRequests)
}
catch(error){
    res.status(error.status||500).json({message:error.message})
}
}
export const getReceivedRequests= async(req,res)=>{
      const userId=req.user.userId;

try{
    const receivedRequests=await requestService.getReceivedRequests(userId)
    res.status(200).json(receivedRequests)
}
catch(error){
    res.status(error.status||500).json({message:error.message})
}
}
export const approveLoanRequest=async(req,res)=>{
    const {id}=req.params
      const userId=req.user.userId;

try{
    const request=await requestService.approveLoanRequest(userId,id)
    res.status(200).json(request)
}
catch(error){
    res.status(error.status||500).json({message:error.message})
}
}
export const rejectLoanRequest=async(req,res)=>{
  const {id}=req.params
  const userId=req.user.userId;

try{
    const request=await requestService.rejectLoanRequest(userId,id)
    res.status(200).json(request)
}
catch(error){
    res.status(error.status||500).json({message:error.message})
}
}
export const cancelLoanRequest=async(req,res)=>{
  const {id}=req.params
    const userId=req.user.userId;

try{
    const request=await requestService.cancelLoanRequest(userId,id)
    res.status(200).json(request)
}
catch(error){
    res.status(error.status||500).json({message:error.message})
}
}