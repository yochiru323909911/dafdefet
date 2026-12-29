
import './NotificationItem.css'

// הצגת התראה בודדת
const NotificationItem = ({
    notification,
    onMarkAsRead,
    onHide
}) => {
    if (!notification) {
        return null
    }

    const formattedDate = notification.createdAt
        ? new Date(notification.createdAt).toLocaleString('he-IL')
        : ''

    return (
        <article
            className={`notification-item ${
                notification.isRead ? 'read' : 'unread'
            }`}
        >
            <div className="notification-item-content">
                <h3>{notification.title}</h3>

                <p>{notification.message}</p>

                {formattedDate && (
                    <small>{formattedDate}</small>
                )}
            </div>

            <div className="notification-item-actions">
                {!notification.isRead && (
                    <button
                        type="button"
                        onClick={() => onMarkAsRead(notification._id)}
                    >
                        סמן כנקראה
                    </button>
                )}

                <button
                    type="button"
                    onClick={() => onHide(notification._id)}
                >
                    הסתר התראה
                </button>
            </div>
        </article>
    )
}

export default NotificationItem
