
import useNotifications from '../../../hooks/useNotifications.js'
import NotificationList from '../components/NotificationList'
import './NotificationsPage.css'

const NotificationsPage = () => {
    const {
        notifications,
        unreadCount,
        loading,
        markAsRead,
        hideNotification
    } = useNotifications()

    return (
        <main className="notifications-page">
            <div className="notifications-page-header">
                <h1>ההתראות שלי</h1>

                <p>
                    {unreadCount > 0
                        ? `יש לך ${unreadCount} התראות שלא נקראו`
                        : 'אין התראות חדשות'}
                </p>
            </div>

            {loading ? (
                <div className="notifications-loading">
                    טוען התראות...
                </div>
            ) : (
                <NotificationList
                    notifications={notifications}
                    onMarkAsRead={markAsRead}
                    onHide={hideNotification}
                />
            )}
        </main>
    )
}

export default NotificationsPage
