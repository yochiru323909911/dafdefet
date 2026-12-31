
import { useEffect } from 'react'
import LoanCard from '../components/LoanCard'
import MyRequestsPage from '../../loanRequests/pages/MyRequestsPage'

const MyBorrowedBooksPage = ({
  loans,
  setMyLoansCount,
  loading
}) => {
  const activeLoans = loans.filter(
    loan => loan.status === 'Active' || loan.status === 'AwaitingPickup'
  )

  useEffect(() => {
    if (!loading) {
      setMyLoansCount(activeLoans.length)
    }
  }, [loading, activeLoans.length, setMyLoansCount])

  return (
    <div className='loans-container'>

      <div className='loan-borrower-header'>
        <h2>ספרים שאני שואלת מאחרים</h2>
        <span>
          מכסה פעילה: {activeLoans.length} מתוך 2 ספרים במקביל
        </span>
      </div>

      {loading && <p className='loading-loans'>טוען...</p>}

      {activeLoans.length === 0 && !loading ? (
        <p className='loans-not-found'>אין השאלות פעילות</p>
      ) : (
        <ul className='loan-ul'>
          {activeLoans.map(loan => (
            <LoanCard
              key={loan._id}
              loan={loan}
              type="borrowed"
            />
          ))}
        </ul>
      )}

      <h2>היסטוריית הבקשות שלי</h2>
      <MyRequestsPage />

    </div>
  )
}

export default MyBorrowedBooksPage
