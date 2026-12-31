
import './UsersTable.css'

// טבלת משתמשים עבור ממשק הניהול
// בהמשך יש לשלב אותה בתוך AdminDashboardPage או ManageUsersPage

const UsersTable = ({
    users,
    onBlock,
    onUnblock,
    loading = false
}) => {
    if (loading) {
        return <p className="admin-loading">טוען משתמשים...</p>
    }

    if (!users || users.length === 0) {
        return <p className="admin-empty">לא נמצאו משתמשים.</p>
    }

    return (
        <div className="admin-table-container">
            <table className="admin-table admin-users-table">
                <thead>
                    <tr>
                        <th>שם מלא</th>
                        <th>דוא"ל</th>
                        <th>טלפון</th>
                        <th>עיר</th>
                        <th>תפקיד</th>
                        <th>דירוג כמלווה</th>
                        <th>דירוג כשואל</th>
                        <th>סטטוס</th>
                        <th>פעולות</th>
                    </tr>
                </thead>

                <tbody>
                    {users.map((user) => (
                        <tr key={user._id}>
                            <td>{user.fullName}</td>
                            <td>{user.email}</td>
                            <td>{user.phone || '—'}</td>
                            <td>{user.city || '—'}</td>

                            <td>
                                {user.role === 'admin'
                                    ? 'מנהל'
                                    : 'משתמש'}
                            </td>
                            <td>
                                {user.lenderRating > 0
                                    ? Number(user.lenderRating).toFixed(1)
                                    : '—'}
                            </td>

                            <td>
                                {user.borrowerRating > 0
                                    ? Number(user.borrowerRating).toFixed(1)
                                    : '—'}
                            </td>

                            <td>
                                <span className={
                                    user.isBlocked
                                        ? 'admin-status blocked'
                                        : 'admin-status active'
                                }>
                                    {user.isBlocked ? 'חסום' : 'פעיל'}
                                </span>
                            </td>

                            <td>
                                {user.role !== 'admin' && (
                                    user.isBlocked ? (
                                        <button
                                            type="button"
                                            className="admin-action-button unblock-button"
                                            onClick={() => onUnblock(user._id)}
                                        >
                                            שחרר חסימה
                                        </button>
                                    ) : (
                                        <button
                                            type="button"
                                            className="admin-action-button block-button"
                                            onClick={() => onBlock(user._id)}
                                        >
                                            חסום משתמש
                                        </button>
                                    )
                                )}
                            </td>
                        </tr>
                    ))}
                </tbody>
            </table>
        </div>
    )
}

export default UsersTable
