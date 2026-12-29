import React, { useEffect, useState } from 'react'
import {getlentLoans,pickupLoan, returnLoan} from '../loans.api'
import LoanCard from '../components/LoanCard'
const MyLentBooksPage = ({setGetLoansCount}) => {
  const [loans,setLoans]=useState([])
  const [loanding,setLoading]=useState(true)
  useEffect(()=>{
   getlentLoans().then(data=>{
    setLoans(data),setLoading(true)})
   .catch(error=>console.error("error fetch lent loans",error))
    .finally(()=>setLoading(false))
  },[])
  const pickup=async(loanId)=>{
    try{
     const req=await pickupLoan(loanId)
     setLoans(prev=> prev.map(loan=>loan=loan._id===loanId?{...loan,status:req.status}:loan))
    
    }
    catch(err){
      console.error("error pickup loans",err)
    }

  }

  if (!loanding)setGetLoansCount(loans.filter(loan=>loan.status==='Active'||loan.status==='AwaitingPickup').length)

  const returnBook=async(loanId)=>{
    try{
     const req=await returnLoan(loanId)
     setLoans(prev=> prev.map(loan=>loan=loan._id===loanId?{...loan,status:req.status}:loan))
    
    }
    catch(err){
      console.error("error return loans",err)
    }

  }
  return (<div className='loans-container'>
    <div className='loan-borrower-header'>
    <h2 >ספרים שאני משאילה לאחרים</h2>
    <span>השאלות{loans.length}</span></div>
    {loanding&&<p className='loading-loans'>טוען...</p>}
    {loans.length===0&&!loanding?
    <p className='loans-not-found'>לא נמצאו השאלות</p>:<ul className='loan-ul'>{
    loans.map(loan=><LoanCard key={loan._id} loan={loan} type="lent" pickup={pickup} returnBook={returnBook}/>)}</ul>}
    </div>
  )
}

export default MyLentBooksPage