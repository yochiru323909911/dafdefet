
import './ReviewsTable.css'

// תרגום סוגי הביקורות לעברית
const reviewTypeLabels = {
    BOOK: 'ביקורת על ספר',
    LENDER: 'דירוג משאיל',
    BORROWER: 'דירוג שואל'
}

// עיצוב תאריך
const formatDate = (date) => {
    if (!date) return '—'

    return new Date(date).toLocaleDateString('he-IL')
}

// טבלת ביקורות עבור ממשק הניהול
const ReviewsTable = ({
    reviews,
    onRemove,
    loading = false
}) => {
    if (loading) {
        return (
            <p className="admin-loading">
                טוען ביקורות...
            </p>
        )
    }

    if (!reviews || reviews.length === 0) {
        return (
            <p className="admin-empty">
                לא נמצאו ביקורות.
            </p>
        )
    }

    return (
        <div className="admin-table-container">
            <table className="admin-table">
                <thead>
                    <tr>
                        <th>סוג הביקורת</th>
                        <th>כותב הביקורת</th>
                        <th>ספר / משתמש</th>
                        <th>דירוג</th>
                        <th>תוכן הביקורת</th>
                        <th>תאריך</th>
                        <th>סטטוס</th>
                        <th>פעולות</th>
                    </tr>
                </thead>

                <tbody>
                    {reviews.map((review) => (
                        <tr key={review._id}>
                            <td>
                                {reviewTypeLabels[review.type] || review.type}
                            </td>

                            <td>
                                {review.authorId?.fullName || '—'}
                            </td>

                            <td>
                                {review.type === 'BOOK'
                                    ? review.bookId?.title || '—'
                                    : review.targetUserId?.fullName || '—'}
                            </td>

                            <td>
                                {review.rating} ⭐
                            </td>

                            <td className="review-comment">
                                {review.comment || 'ללא תוכן'}
                            </td>

                            <td>
                                {formatDate(review.createdAt)}
                            </td>

                            <td>
                                <span className={
                                    review.isDeleted
                                        ? 'admin-status blocked'
                                        : 'admin-status active'
                                }>
                                    {review.isDeleted ? 'הוסרה' : 'פעילה'}
                                </span>
                            </td>

                            <td>
                                {!review.isDeleted && (
                                    <button
                                        type="button"
                                        className="admin-action-button block-button"
                                        onClick={() => onRemove(review._id)}
                                    >
                                        הסר ביקורת
                                    </button>
                                )}
                            </td>
                        </tr>
                    ))}
                </tbody>
            </table>
        </div>
    )
}

export default ReviewsTable
