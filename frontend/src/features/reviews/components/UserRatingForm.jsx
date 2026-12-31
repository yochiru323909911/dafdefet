
import { useState } from 'react'
import StarRating from './StarRating'
import './UserRatingForm.css'

const UserRatingForm = ({
  loanId,
  type,
  targetName,
  onReviewSubmitted
}) => {
  const [rating, setRating] = useState(0)
  const [comment, setComment] = useState('')
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')
  const [submitting, setSubmitting] = useState(false)

  const isValidType = type === 'LENDER' || type === 'BORROWER'

  const title =
    type === 'LENDER'
      ? `איך הייתה חוויית שאילת הספר מ${targetName}?`
      : `איך הייתה חוויית ההשאלה שלך ל${targetName}?`

  const handleSubmit = async (event) => {
    event.preventDefault()
    setError('')
    setSuccess('')

    if (!loanId) {
      setError('לא ניתן לשלוח דירוג ללא פרטי השאלה.')
      return
    }

    if (!isValidType) {
      setError('סוג הדירוג אינו תקין.')
      return
    }

    if (rating === 0) {
      setError('יש לבחור דירוג לפני השליחה.')
      return
    }

    try {
      setSubmitting(true)

      await onReviewSubmitted({
        type,
        loanId,
        rating,
        comment: comment.trim()
      })

      setRating(0)
      setComment('')
      setSuccess('הדירוג נשלח בהצלחה!')
    } catch (err) {
      setError(
        err.response?.data?.message ||
        'אירעה שגיאה בשליחת הדירוג.'
      )
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <form className="user-rating-form" onSubmit={handleSubmit}>
      <h3>{title}</h3>

      <div className="user-rating-form__field">
        <label>הדירוג שלך</label>

        <StarRating
          value={rating}
          onChange={setRating}
          interactive
          showValue={false}
          size="large"
        />
      </div>

      <div className="user-rating-form__field">
        <label htmlFor="user-rating-comment">
          תגובה (לא חובה)
        </label>

        <textarea
          id="user-rating-comment"
          value={comment}
          onChange={(event) => setComment(event.target.value)}
          placeholder="אפשר להוסיף תגובה..."
          maxLength={1000}
          rows={4}
        />

        <span className="user-rating-form__counter">
          {comment.length}/1000
        </span>
      </div>

      {error && (
        <p className="user-rating-form__error">{error}</p>
      )}

      {success && (
        <p className="user-rating-form__success">{success}</p>
      )}

      <button
        type="submit"
        disabled={submitting}
        className="user-rating-form__submit"
      >
        {submitting ? 'שולח...' : 'שליחת דירוג'}
      </button>
    </form>
  )
}

export default UserRatingForm
