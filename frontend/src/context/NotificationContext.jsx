import {
    createContext,
    useState,
    useCallback,
    useEffect
} from 'react'

import useAuth from '../hooks/useAuth.js'

import {
    getMyNotifications,
    markNotificationAsRead,
    hideNotification
} from '../features/notifications/notifications.api.js'

export const NotificationContext = createContext(null)

export const NotificationProvider = ({ children }) => {
    const { isAuthenticated } = useAuth()

    const [notifications, setNotifications] = useState([])
    const [loading, setLoading] = useState(false)

    const unreadCount = notifications.filter(
        (notification) => !notification.isRead
    ).length

    const fetchNotifications = useCallback(async () => {
        if (!isAuthenticated) {
            setNotifications([])
            return
        }

        try {
            setLoading(true)

            const data = await getMyNotifications()
            setNotifications(data)

        } catch (error) {
            console.error('Failed to fetch notifications:', error)
        } finally {
            setLoading(false)
        }
    }, [isAuthenticated])

    useEffect(() => {
        if (isAuthenticated) {
            fetchNotifications()
        } else {
            setNotifications([])
        }
    }, [isAuthenticated, fetchNotifications])

    const markAsRead = async (notificationId) => {
        try {
            const updatedNotification =
                await markNotificationAsRead(notificationId)

            setNotifications((previousNotifications) =>
                previousNotifications.map((notification) =>
                    notification._id === notificationId
                        ? updatedNotification
                        : notification
                )
            )

        } catch (error) {
            console.error('Failed to mark notification as read:', error)
        }
    }

    const hideNotificationById = async (notificationId) => {
        try {
            await hideNotification(notificationId)

            setNotifications((previousNotifications) =>
                previousNotifications.filter(
                    (notification) => notification._id !== notificationId
                )
            )

        } catch (error) {
            console.error('Failed to hide notification:', error)
        }
    }

    const value = {
        notifications,
        unreadCount,
        loading,
        fetchNotifications,
        markAsRead,
        hideNotification: hideNotificationById
    }

    return (
        <NotificationContext.Provider value={value}>
            {children}
        </NotificationContext.Provider>
    )
}

export default NotificationProvider