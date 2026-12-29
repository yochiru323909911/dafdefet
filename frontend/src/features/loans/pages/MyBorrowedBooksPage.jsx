
import React, { useEffect, useState } from 'react'
import { getBorrowedLoans } from '../loans.api'
import LoanCard from '../components/LoanCard'
import LoanReviewsSection from '../../reviews/components/LoanReviewsSection'
import MyRequestsPage from '../../loanRequests/pages/MyRequestsPage'
import '../components/loan.css'

const MyBorrowedBooksPage = ({ setMyLoansCount }) => {
  const [loans, setLoans] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const loadLoans = async () => {
      try {
        const data = await getBorrowedLoans()
        setLoans(data)
      } catch (error) {
        console.error('Error fetching borrowed loans:', error)
      } finally {
        setLoading(false)
      }
    }

    loadLoans()
  }, [])

  // רק השאלות פעילות נספרות במכסה
  const activeLoans = loans.filter(
    loan =>
      loan.status === 'Active' ||
      loan.status === 'AwaitingPickup'
  )

  // עדכון מספר ההשאלות הפעילות ברכיב האב
  useEffect(() => {
    setMyLoansCount?.(activeLoans.length)
  }, [loans, setMyLoansCount])

  return (
    <div className="loans-container">
      <div className="loan-borrower-header">
        <h2>ספרים שאני שואלת מאחרים</h2>
        <span>
          מכסה פעילה: {activeLoans.length} מתוך 2 ספרים במקביל
        </span>
      </div>

      {loading && (
        <h3 className="loading-loans">טוען...</h3>
      )}

      {!loading && loans.length === 0 && (
        <p className="loans-not-found">
          לא נמצאו השאלות
        </p>
      )}

      {!loading && loans.length > 0 && (
        <ul className="loan-ul">
          {loans.map(loan => (
            <React.Fragment key={loan._id}>
              <LoanCard
                loan={loan}
                type="borrowed"
              />

              {loan.status === 'Returned' && (
                <LoanReviewsSection loan={loan} />
              )}
            </React.Fragment>
          ))}
        </ul>
      )}

      <h2>היסטוריית הבקשות שלי</h2>
      <MyRequestsPage />
    </div>
  )
}

export default MyBorrowedBooksPage
