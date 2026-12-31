
import { useEffect, useState } from 'react'
import {
  getMyReviews
} from '../reviews.api'
import {
  getBorrowedLoans,
  getlentLoans
} from '../../loans/loans.api'
import LoanReviewsSection from '../components/LoanReviewsSection'
import StarRating from '../components/StarRating'
import './MyReviewsPage.css'

const getReviewTitle = (review) => {
  if (review.type === 'BOOK') {
    return review.bookId?.title || 'ספר'
  }

  const targetName = review.targetUserId?.fullName || 'משתמש'

  if (review.type === 'LENDER') {
    return `דירוג למשאיל: ${targetName}`
  }

  if (review.type === 'BORROWER') {
    return `דירוג לשואל: ${targetName}`
  }

  return 'ביקורת'
}

const getReviewTypeLabel = (type) => {
  if (type === 'BOOK') return 'ביקורת על ספר'
  if (type === 'LENDER') return 'דירוג משאיל'
  if (type === 'BORROWER') return 'דירוג שואל'

  return 'ביקורת'
}

const MyReviewsPage = () => {
  const [reviews, setReviews] = useState([])
  const [returnedLoans, setReturnedLoans] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    const loadReviewsPage = async () => {
      try {
        setLoading(true)
        setError('')

        const [myReviews, borrowedLoans, lentLoans] = await Promise.all([
          getMyReviews(),
          getBorrowedLoans(),
          getlentLoans()
        ])

        setReviews(myReviews)

        const returnedBorrowedLoans = borrowedLoans.filter(
          loan => loan.status === 'Returned'
        )

        const returnedLentLoans = lentLoans.filter(
          loan => loan.status === 'Returned'
        )

        setReturnedLoans([
          ...returnedBorrowedLoans,
          ...returnedLentLoans
        ])
      } catch (err) {
        setError(
          err.response?.data?.message ||
          'לא הצלחנו לטעון את הביקורות שלך.'
        )
      } finally {
        setLoading(false)
      }
    }

    loadReviewsPage()
  }, [])

  if (loading) {
    return <p className="my-reviews-message">טוען את הביקורות שלך...</p>
  }

  if (error) {
    return <p className="my-reviews-error">{error}</p>
  }

  return (
    <div className="my-reviews-page">

      {/* דירוגים שממתינים לי - צד ימין */}
      <section className="my-reviews-section my-reviews-pending">
        <div className="my-reviews-section__header">
          <div className="my-reviews-section__icon">
            <span>★</span>
          </div>

          <div>
            <h2>דירוגים שממתינים לי</h2>
            <p> השאלות שהסתיימו וממתינות לביקורות</p>
          </div>
        </div>

        <div className="my-reviews-section__content">
          {returnedLoans.length === 0 ? (
            <p className="my-reviews-message">
              אין כרגע השאלות שהסתיימו וממתינות לדירוג.
            </p>
          ) : (
            returnedLoans.map(loan => (
              <div
                key={loan._id}
                className="my-reviews-loan"
              >
                <h3>
                  {loan.bookCopyId?.bookId?.title || 'ספר ללא שם'}
                </h3>

                <LoanReviewsSection loan={loan} />
              </div>
            ))
          )}
        </div>
      </section>

      {/* ביקורות שכבר כתבתי - צד שמאל */}
      <section className="my-reviews-section my-reviews-submitted">
        <div className="my-reviews-section__header">
          <div className="my-reviews-section__icon">
            <span>✎</span>
          </div>

          <div>
            <h2>ביקורות שכתבתי</h2>
            <p>הדירוגים והביקורות ששלחתי בעבר</p>
          </div>
        </div>

        <div className="my-reviews-section__content">
          {reviews.length === 0 ? (
            <p className="my-reviews-message">
              עדיין לא כתבת ביקורות.
            </p>
          ) : (
            <div className="my-reviews-list">
              {reviews.map(review => (
                <article
                  key={review._id}
                  className="my-review-card"
                >
                  <div className="my-review-card__header">
                    <div>
                      <span className="my-review-type">
                        {getReviewTypeLabel(review.type)}
                      </span>

                      <h3>{getReviewTitle(review)}</h3>
                    </div>

                    <StarRating
                      value={review.rating}
                      size="small"
                    />
                  </div>

                  {review.comment && (
                    <p className="my-review-comment">
                      {review.comment}
                    </p>
                  )}

                  {review.createdAt && (
                    <span className="my-review-date">
                      {new Date(review.createdAt).toLocaleDateString('he-IL')}
                    </span>
                  )}
                </article>
              ))}
            </div>
          )}
        </div>
      </section>

    </div>
  )
}

export default MyReviewsPage
