
import api from '../../services/api.js'

// שליפת כל המשתמשים
export const getAllUsers = async () => {
    const response = await api.get('/admin/users')
    return response.data
}

// שליפת כל הספרים
export const getAllBooks = async () => {
    const response = await api.get('/admin/books')
    return response.data
}

// שליפת כל הביקורות
export const getAllReviews = async () => {
    const response = await api.get('/admin/reviews')
    return response.data
}

// שליפת כל ההשאלות
export const getAllLoans = async () => {
    const response = await api.get('/admin/loans')
    return response.data
}

// שליפת כל בקשות ההשאלה
export const getAllLoanRequests = async () => {
    const response = await api.get('/admin/loan-requests')
    return response.data
}

// חסימת משתמש
export const blockUser = async (userId) => {
    const response = await api.patch(`/admin/users/${userId}/block`)
    return response.data
}

// שחרור חסימה של משתמש
export const unblockUser = async (userId) => {
    const response = await api.patch(`/admin/users/${userId}/unblock`)
    return response.data
}

// הסרת ספר
export const removeBook = async (bookId) => {
    const response = await api.delete(`/admin/books/${bookId}`)
    return response.data
}

// הסרת ביקורת
export const removeReview = async (reviewId) => {
    const response = await api.delete(`/admin/reviews/${reviewId}`)
    return response.data
}
