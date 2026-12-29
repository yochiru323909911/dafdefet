import React, { useEffect, useState } from 'react'
import {getBorrowedLoans} from '../loans.api'
import LoanCard from '../components/LoanCard'
import '../components/loan.css'
import MyRequestsPage from '../../loanRequests/pages/MyRequestsPage'
const MyBorrowedBooksPage = ({setMyLoansCount}) => {
  const [loans,setLoans]=useState([])
  const [loanding,setLoading]=useState(true)

  useEffect(()=>{
   getBorrowedLoans().then(data=>{
    setLoans(data)},setLoading(true))
   .catch(error=>console.error("error fetch borrowed loans",error))
   .finally(()=>setLoading(false))
  },[])
  const activeLoans=loans.filter(loan=>loan.status==='Active'||loan.status==='AwaitingPickup')
  if (!loanding)setMyLoansCount(activeLoans.length)
  return (<div className='loans-container'>
  <div className='loan-borrower-header'>
    <h2>ספרים שאני שואלת מאחרים</h2>
    <span>מכסה פעילה:{activeLoans.length} מתוך 2 ספרים במקביל</span></div>
    {loanding&&<p className='loading-loans'>טוען...</p>}
    {activeLoans.length===0&&!loanding?
    <p className='loans-not-found'>אין השאלות פעילות</p>:<ul className='loan-ul'>{
    activeLoans.map(loan=><LoanCard key={loan._id} loan={loan} type="borrowed"/>)}</ul>}
    <h2>היסטוריית הבקשות שלי</h2>
    <MyRequestsPage/>
    </div>
  )
}

export default MyBorrowedBooksPage