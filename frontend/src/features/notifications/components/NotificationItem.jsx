
import { useNavigate } from "react-router";
import './NotificationItem.css';

// הצגת התראה בודדת
const NotificationItem = ({
    notification,
    onMarkAsRead,
    onHide
}) => {
    const navigate = useNavigate();

    if (!notification) {
        return null;
    }

    const formattedDate = notification.createdAt
        ? new Date(notification.createdAt).toLocaleString('he-IL')
        : '';

    // קביעת יעד הניווט בהתאם לסוג ההתראה
    const getNavigationTarget = () => {
        switch (notification.type) {
            case "LOAN_REQUEST":
                return {
                    tab: "getrequests",
                    label: "לצפייה בבקשות"
                };

            case "LOAN_APPROVED":
            case "LOAN_REJECTED":
                return {
                    tab: "myloans",
                    label: "לצפייה בהשאלות שלי"
                };

            case "LOAN_CANCELLED":
                if (notification.relatedModel === "Loan") {
                    return {
                        tab: "getloans",
                        label: "לצפייה בספרים שהשאלתי"
                    };
                }

                return {
                    tab: "getrequests",
                    label: "לצפייה בבקשות"
                };

            case "LOAN_REMINDER":
            case "LOAN_RETURNED":
            case "LOAN_EXPIRED":
            case "USER_BLOCKED":
                return {
                    tab: "myloans",
                    label: "לצפייה בהשאלות שלי"
                };

            default:
                return null;
        }
    };

    const navigationTarget = getNavigationTarget();

    const handleNavigation = () => {
        if (navigationTarget) {
            navigate('/my-account', {
                state: {
                    tab: navigationTarget.tab
                }
            });
        }
    };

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

                {navigationTarget && (
                    <button
                        type="button"
                        onClick={handleNavigation}
                    >
                        {navigationTarget.label}
                    </button>
                )}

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
    );
};

export default NotificationItem;
