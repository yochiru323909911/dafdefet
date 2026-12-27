import React, { useEffect, useState } from 'react'
import {getBorrowedLoans} from '../loans.api'
import LoanCard from '../components/LoanCard'
import '../components/loan.css'
const MyBorrowedBooksPage = () => {
  const [loans,setLoans]=useState([])
  const [loanding,setLoading]=useState(true)

  useEffect(()=>{
   getBorrowedLoans().then(data=>{
    setLoans(data)},setLoading(true))
   .catch(error=>console.error("error fetch borrowed loans",error))
   .finally(()=>setLoading(false))
  },[])
  const activeLoans=loans.filter(loan=>loan.status==='Active'||loan.status==='AwaitingPickup')
  return (<div className='loans-container'>
  <div className='loan-borrower-header'>
    <h2>ספרים שאני שואלת מאחרים</h2>
    <span>מכסה פעילה:{activeLoans.length} מתוך 2 ספרים במקביל</span></div>
    {loanding&&<h3 className='loading-loans'>טוען...</h3>}
    {loans.length===0&&!loanding?
    <p className='loans-not-found'>לא נמצאו השאלות</p>:<ul className='loan-ul'>{
    activeLoans.map(loan=><LoanCard key={loan._id} loan={loan} type="borrowed"/>)}</ul>}
    </div>
  )
}

export default MyBorrowedBooksPage