import { useCallback, useEffect, useState } from 'react'
import {
    getAllReviews,
    removeReview
} from '../admin.api.js'

import ReviewsTable from '../components/ReviewsTable.jsx'
import './adminPages.css'

// עמוד ניהול ביקורות בממשק הניהול
const ManageReviewsPage = () => {
    const [reviews, setReviews] = useState([])
    const [loading, setLoading] = useState(true)
    const [error, setError] = useState('')

    // טעינת כל הביקורות מהשרת
    const fetchReviews = useCallback(async () => {
        try {
            setLoading(true)
            setError('')

            const data = await getAllReviews()
            setReviews(data)
        } catch (err) {
            console.error('Failed to load reviews:', err)
            setError('לא ניתן לטעון את רשימת הביקורות.')
        } finally {
            setLoading(false)
        }
    }, [])

    useEffect(() => {
        fetchReviews()
    }, [fetchReviews])

    // הסרת ביקורת
    const handleRemoveReview = async (reviewId) => {
        const confirmed = window.confirm(
            'האם את בטוחה שברצונך להסיר את הביקורת?'
        )

        if (!confirmed) return

        try {
            setError('')
            await removeReview(reviewId)
            await fetchReviews()
        } catch (err) {
            console.error('Failed to remove review:', err)
            setError('לא ניתן להסיר את הביקורת.')
        }
    }

    return (
        <div className="admin-page">
            <div className="admin-page-header">
                <h1>ניהול ביקורות</h1>
                <p>
                    בעמוד זה ניתן לצפות בביקורות שנכתבו במערכת
                    ולהסיר ביקורות לפי הצורך.
                </p>
            </div>
            {error && (
                <p className="admin-error">
                    {error}
                </p>
            )}

            <ReviewsTable
                reviews={reviews}
                onRemove={handleRemoveReview}
                loading={loading}
            />
        </div>
    )
}

export default ManageReviewsPage