
import api from '../../services/api'

// יצירת ביקורת חדשה
export const createReview = async (reviewData) => {
  const response = await api.post('/reviews', reviewData)
  return response.data
}

// שליפת ביקורות על ספר
export const getBookReviews = async (bookId) => {
  const response = await api.get(`/reviews/book/${bookId}`)
  return response.data
}

// שליפת ביקורות על משתמש
export const getUserReviews = async (userId, type) => {
  const response = await api.get(`/reviews/user/${userId}`, {
    params: { type }
  })
  return response.data
}

// שליפת הביקורות שכתב המשתמש המחובר
export const getMyReviews = async () => {
  const response = await api.get('/reviews/my')
  return response.data
}
