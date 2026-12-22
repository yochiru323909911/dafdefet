import * as loanServices from './loans.service.js'
export const getMyBorrowings=async(req,res)=>{
try{
    const userId=req.user.userId
    const myBorrowings=await loanServices.getMyBorrowings(userId)
    res.status(200).json(myBorrowings)
}
catch(err){
    res.status(err.status||500).json({message:err.message})
}
}
export const getMylents=async(req,res)=>{
   
try{ const userId=req.user.userId
    const myLents=await loanServices.getMylents(userId)
    res.status(200).json(myLents)

}
catch(err){
     res.status(err.status||500).json({message:err.message})
}
}
export const pickupBook=async(req,res)=>{
    
try{
        const userId=req.user.userId
    const {id}=req.params
    const book=await loanServices.pickupBook(userId,id)
    res.status(200).json(book)

}
catch(err){
     res.status(err.status||500).json({message:err.message})
}
}
export const returnBook=async(req,res)=>{
try{
        const userId=req.user.userId
    const {id}=req.params
    const book=await loanServices.returnBook(userId,id)
        res.status(200).json(book)

}
catch(err){
     res.status(err.status||500).json({message:err.message})
}
}
export const cancelLoan=async(req,res)=>{
try{
    const userId=req.user.userId
    const {id}=req.params
    const book=await loanServices.cancelLoan(userId,id)
        res.status(200).json(book)
}
catch(err){
     res.status(err.status||500).json({message:err.message})
}
}