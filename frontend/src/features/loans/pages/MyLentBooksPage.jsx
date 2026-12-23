import React, { useEffect, useState } from 'react'
import {getlentLoans} from '../loans.api'
import LoanCard from '../components/LoanCard'
const MyLentBooksPage = () => {
  const [loans,setLoans]=useState([])
  const [loanding,setLoading]=useState(true)
  useEffect(()=>{
   getlentLoans().then(data=>{
    setLoans(data),setLoading(true)})
   .catch(error=>console.error("error fetch borrowed loans",error))
    .finally(()=>setLoading(false))
  },[])
  return (<div className='loans-container'>
    <div className='loan-borrower-header'>
    <h2 >ספרים שאני משאילה לאחרים</h2>
    <span>השאלות{loans.length}</span></div>
    {loanding&&<h3 className='loading-loans'>טוען...</h3>}
    {loans.length===0&&!loanding?
    <p className='loans-not-found'>לא נמצאו השאלות</p>:<ul className='loan-ul'>{
    loans.map(loan=><LoanCard key={loan._id} loan={loan} type="lent"/>)}</ul>}
    </div>
  )
}

export default MyLentBooksPage