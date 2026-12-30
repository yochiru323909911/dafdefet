import LoanCard from '../components/LoanCard'
import LoanReviewsSection from '../../reviews/components/LoanReviewsSection'
import MyRequestsPage from '../../loanRequests/pages/MyRequestsPage'

const MyBorrowedBooksPage = ({
  loans,
  setLoans,
  setMyLoansCount,
  loading
}) => {

  // השאלות פעילות
  const activeLoans = loans.filter(
    loan => loan.status === 'Active' || loan.status === 'AwaitingPickup'
  )

  // השאלות שהוחזרו
  const returnedLoans = loans.filter(
    loan => loan.status === 'Returned'
  )

  if (!loading) {
    setMyLoansCount(activeLoans.length)
  }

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

      <h2>ספרים שהחזרתי – דירוגים וביקורות</h2>

      {!loading && returnedLoans.length === 0 && (
        <p>אין עדיין ספרים שהוחזרו.</p>
      )}

      {returnedLoans.map(loan => (
        <div key={loan._id} className="returned-loan-review">
          <h3>{loan.bookCopyId?.bookId?.title}</h3>
          <LoanReviewsSection loan={loan} />
        </div>
      ))}

      <h2>היסטוריית הבקשות שלי</h2>
      <MyRequestsPage />

    </div>
  )
}

export default MyBorrowedBooksPage