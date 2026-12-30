
import StarRating from './StarRating'
import './ReviewList.css'

const ReviewList = ({
  reviews = [],
  loading = false,
  error = '',
  emptyMessage = 'עדיין אין ביקורות.'
}) => {
  if (loading) {
    return <p className="review-list__message">טוען ביקורות...</p>
  }

  if (error) {
    return <p className="review-list__error">{error}</p>
  }

  if (!reviews.length) {
    return <p className="review-list__message">{emptyMessage}</p>
  }

  return (
    <div className="review-list">
      {reviews.map((review) => {
        const authorName =
          review.authorId?.fullName ||
          review.author?.fullName ||
          'משתמש'

        const createdAt = review.createdAt
          ? new Date(review.createdAt).toLocaleDateString('he-IL')
          : ''

        return (
          <article
            key={review._id}
            className="review-list__item"
          >
            <div className="review-list__header">
              <div className="review-list__author">
                <strong>{authorName}</strong>
                {createdAt && (
                  <span className="review-list__date">
                    {createdAt}
                  </span>
                )}
              </div>

              <StarRating
                value={review.rating}
                size="small"
              />
            </div>

            {review.comment && (
              <p className="review-list__comment">
                {review.comment}
              </p>
            )}
          </article>
        )
      })}
    </div>
  )
}

export default ReviewList
