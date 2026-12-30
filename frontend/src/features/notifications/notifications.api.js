
import api from '../../services/api.js'

// שליפת כל ההתראות של המשתמש המחובר
export const getMyNotifications = async () => {
    const response = await api.get('/notifications')
    return response.data
}

// סימון התראה כנקראה
export const markNotificationAsRead = async (notificationId) => {
    const response = await api.patch(
        `/notifications/${notificationId}/read`
    )

    return response.data
}

// הסתרת התראה
export const hideNotification = async (notificationId) => {
    const response = await api.patch(
        `/notifications/${notificationId}/hide`
    )

    return response.data
}
