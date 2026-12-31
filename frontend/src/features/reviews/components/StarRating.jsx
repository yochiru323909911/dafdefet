
import './StarRating.css'

const StarRating = ({
  value = 0,
  onChange,
  interactive = false,
  showValue = true,
  size = 'medium'
}) => {
  const rating = Math.min(5, Math.max(0, Number(value) || 0))

  const handleClick = (star) => {
    if (interactive && onChange) {
      onChange(star)
    }
  }

  return (
    <div className={`star-rating star-rating--${size}`}>
      <div
        className="star-rating__stars"
        role={interactive ? 'group' : undefined}
        aria-label={interactive ? 'בחירת דירוג' : `דירוג ${rating} מתוך 5`}
      >
        {[1, 2, 3, 4, 5].map((star) => {
          const filled = star <= rating

          if (interactive) {
            return (
              <button
                key={star}
                type="button"
                className={`star-rating__star ${
                  filled ? 'star-rating__star--filled' : ''
                }`}
                onClick={() => handleClick(star)}
                aria-label={`${star} מתוך 5`}
                aria-pressed={rating === star}
              >
                ★
              </button>
            )
          }

          return (
            <span
              key={star}
              className={`star-rating__star ${
                filled ? 'star-rating__star--filled' : ''
              }`}
              aria-hidden="true"
            >
              ★
            </span>
          )
        })}
      </div>

      {showValue && (
        <span className="star-rating__value">
          {rating > 0
            ? `${rating.toLocaleString('en-US', { maximumFractionDigits: 2 })} / 5`
            : 'אין דירוג'}
        </span>
      )}
    </div>
  )
}

export default StarRating
