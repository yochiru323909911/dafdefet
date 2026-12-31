
import React, { useEffect, useState } from 'react'
import useAuth from '../../../hooks/useAuth'
import {
  createReview,
  getBookReviews,
  getUserReviews
} from '../reviews.api'

import BookReviewForm from './BookReviewForm'
import UserRatingForm from './UserRatingForm'
import './LoanReviewsSection.css'

const getId = (value) => {
  return value?._id || value
}

const LoanReviewsSection = ({ loan }) => {
  const { user } = useAuth()

  const [existingReviews, setExistingReviews] = useState({
    BOOK: false,
    LENDER: false,
    BORROWER: false
  })

  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  const userId = getId(user)
  const borrowerId = getId(loan?.borrowerId)
  const lenderId = getId(loan?.lenderId)
  const bookId = getId(loan?.bookCopyId?.bookId)
  const loanId = getId(loan)

  // שמות השואל והמשאיל
  const borrowerName = loan?.borrowerId?.fullName || 'השואל'
  const lenderName = loan?.lenderId?.fullName || 'המשאיל'

  const isBorrower = String(userId) === String(borrowerId)
  const isLender = String(userId) === String(lenderId)

  useEffect(() => {
    let isMounted = true

    const loadExistingReviews = async () => {
      if (
        !loan ||
        loan.status !== 'Returned' ||
        !userId ||
        (!isBorrower && !isLender)
      ) {
        setLoading(false)
        return
      }

      try {
        setLoading(true)
        setError('')

        const matchesLoan = (reviews) =>
          reviews.some(
            (review) => String(getId(review.loanId)) === String(loanId)
          )

        if (isBorrower) {
          const [bookReviews, lenderReviews] = await Promise.all([
            getBookReviews(bookId),
            getUserReviews(lenderId, 'LENDER')
          ])

          if (isMounted) {
            setExistingReviews({
              BOOK: matchesLoan(bookReviews),
              LENDER: matchesLoan(lenderReviews),
              BORROWER: false
            })
          }
        } else {
          const borrowerReviews = await getUserReviews(
            borrowerId,
            'BORROWER'
          )

          if (isMounted) {
            setExistingReviews({
              BOOK: false,
              LENDER: false,
              BORROWER: matchesLoan(borrowerReviews)
            })
          }
        }
      } catch (err) {
        if (isMounted) {
          setError(
            err.response?.data?.message ||
            'לא הצלחנו לטעון את נתוני הדירוגים.'
          )
        }
      } finally {
        if (isMounted) {
          setLoading(false)
        }
      }
    }

    loadExistingReviews()

    return () => {
      isMounted = false
    }
  }, [
    loanId,
    userId,
    borrowerId,
    lenderId,
    bookId,
    isBorrower,
    isLender,
    loan?.status
  ])

  const handleReviewSubmitted = async (reviewData) => {
    await createReview(reviewData)

    setExistingReviews((previous) => ({
      ...previous,
      [reviewData.type]: true
    }))
  }

  if (!loan || loan.status !== 'Returned') {
    return null
  }

  if (!isBorrower && !isLender) {
    return null
  }

  if (loading) {
    return <p>טוען דירוגים...</p>
  }

  if (error) {
    return <p className="review-error">{error}</p>
  }

  return (
    <section className="loan-reviews-section">
      <div className="loan-reviews-grid">
        {isBorrower && (
          <>
            <div className="loan-review-card">
              {existingReviews.BOOK ? (
                <p className="loan-review-completed">
                  כבר שלחת ביקורת על הספר הזה.
                </p>
              ) : (
                <BookReviewForm
                  loanId={loanId}
                  onReviewSubmitted={handleReviewSubmitted}
                />
              )}
            </div>

            <div className="loan-review-card">
              {existingReviews.LENDER ? (
                <p className="loan-review-completed">
                  כבר דירגת את המשאיל בהשאלה הזו.
                </p>
              ) : (
                <UserRatingForm
                  loanId={loanId}
                  type="LENDER"
                  targetName={lenderName}
                  onReviewSubmitted={handleReviewSubmitted}
                />
              )}
            </div>
          </>
        )}

        {isLender && (
          <div className="loan-review-card">
            {existingReviews.BORROWER ? (
              <p className="loan-review-completed">
                כבר דירגת את השואל בהשאלה הזו.
              </p>
            ) : (
              <UserRatingForm
                loanId={loanId}
                type="BORROWER"
                targetName={borrowerName}
                onReviewSubmitted={handleReviewSubmitted}
              />
            )}
          </div>
        )}
      </div>
    </section>
  )
}

export default LoanReviewsSection
