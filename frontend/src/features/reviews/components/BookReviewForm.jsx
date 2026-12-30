
import { useState } from 'react'
import StarRating from './StarRating'
import './BookReviewForm.css'

const BookReviewForm = ({ loanId, onReviewSubmitted }) => {
  const [rating, setRating] = useState(0)
  const [comment, setComment] = useState('')
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')
  const [submitting, setSubmitting] = useState(false)

  const handleSubmit = async (event) => {
    event.preventDefault()
    setError('')
    setSuccess('')

    if (!loanId) {
      setError('לא ניתן לשלוח ביקורת ללא פרטי השאלה.')
      return
    }

    if (rating === 0) {
      setError('יש לבחור דירוג לפני שליחת הביקורת.')
      return
    }

    try {
      setSubmitting(true)

      await onReviewSubmitted({
        type: 'BOOK',
        loanId,
        rating,
        comment: comment.trim()
      })

      setRating(0)
      setComment('')
      setSuccess('הביקורת נשלחה בהצלחה!')
    } catch (err) {
      setError(
        err.response?.data?.message ||
        'אירעה שגיאה בשליחת הביקורת.'
      )
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <form className="book-review-form" onSubmit={handleSubmit}>
      <h3>כתיבת ביקורת על הספר</h3>

      <div className="book-review-form__field">
        <label>הדירוג שלך</label>
        <StarRating
          value={rating}
          onChange={setRating}
          interactive
          showValue={false}
          size="large"
        />
      </div>

      <div className="book-review-form__field">
        <label htmlFor="book-review-comment">
          תגובה (לא חובה)
        </label>

        <textarea
          id="book-review-comment"
          value={comment}
          onChange={(event) => setComment(event.target.value)}
          placeholder="כתבי מה חשבת על הספר..."
          maxLength={1000}
          rows={4}
        />

        <span className="book-review-form__counter">
          {comment.length}/1000
        </span>
      </div>

      {error && (
        <p className="book-review-form__error">{error}</p>
      )}

      {success && (
        <p className="book-review-form__success">{success}</p>
      )}

      <button
        type="submit"
        disabled={submitting}
        className="book-review-form__submit"
      >
        {submitting ? 'שולח...' : 'שליחת ביקורת'}
      </button>
    </form>
  )
}

export default BookReviewForm
