
import { useNavigate } from 'react-router'
import useNotifications from '../../../hooks/useNotifications.js'
import './NotificationBell.css'

// סמל ההתראות בסרגל הניווט
// בהמשך יש לשלב אותו בתוך קומפוננטת הניווט הראשית
const NotificationBell = () => {
    const navigate = useNavigate()

    const { unreadCount } = useNotifications()

    return (
        <button
            type="button"
            className="notification-bell"
            onClick={() => navigate('/notifications')}
            aria-label={`התראות, ${unreadCount} התראות שלא נקראו`}
        >
            <span className="notification-bell-icon">
                🔔
            </span>

            {unreadCount > 0 && (
                <span className="notification-bell-badge">
                    {unreadCount > 99 ? '99+' : unreadCount}
                </span>
            )}
        </button>
    )
}

export default NotificationBell
