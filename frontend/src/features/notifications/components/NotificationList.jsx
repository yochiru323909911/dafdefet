
import NotificationItem from './NotificationItem.jsx'
import './NotificationList.css'

// הצגת רשימת ההתראות של המשתמש
const NotificationList = ({
    notifications,
    onMarkAsRead,
    onHide
}) => {
    if (!notifications || notifications.length === 0) {
        return (
            <p className="notifications-empty">
                אין לך התראות להצגה.
            </p>
        )
    }

    return (
        <section className="notification-list">
            {notifications.map((notification) => (
                <NotificationItem
                    key={notification._id}
                    notification={notification}
                    onMarkAsRead={onMarkAsRead}
                    onHide={onHide}
                />
            ))}
        </section>
    )
}

export default NotificationList
