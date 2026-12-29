
import './LoanRequestsTable.css'

// המרת סטטוס הבקשה לעברית
const statusLabels = {
    Pending: 'ממתינה',
    Approved: 'אושרה',
    Rejected: 'נדחתה',
    Canceled: 'בוטלה',
    Expired: 'פג תוקף'
}

// עיצוב תאריך
const formatDate = (date) => {
    if (!date) return '—'

    return new Date(date).toLocaleDateString('he-IL')
}

// טבלת בקשות השאלה עבור ממשק הניהול
const LoanRequestsTable = ({
    requests,
    loading = false
}) => {
    if (loading) {
        return (
            <p className="admin-loading">
                טוען בקשות השאלה...
            </p>
        )
    }

    if (!requests || requests.length === 0) {
        return (
            <p className="admin-empty">
                לא נמצאו בקשות השאלה.
            </p>
        )
    }

    return (
        <div className="admin-table-container">
            <table className="admin-table">
                <thead>
                    <tr>
                        <th>ספר</th>
                        <th>מבקש ההשאלה</th>
                        <th>משאיל</th>
                        <th>סטטוס</th>
                        <th>תאריך בקשה</th>
                        <th>תאריך תגובה</th>
                    </tr>
                </thead>

                <tbody>
                    {requests.map((request) => (
                        <tr key={request._id}>
                            <td>
                                {request.bookCopyId?.bookId?.title || '—'}
                            </td>

                            <td>
                                {request.borrowerId?.fullName || '—'}
                            </td>

                            <td>
                                {request.bookCopyId?.OwnerId?.fullName || '—'}
                            </td>

                            <td>
                                <span className="admin-status active">
                                    {statusLabels[request.status] || request.status}
                                </span>
                            </td>

                            <td>
                                {formatDate(request.requestedAt)}
                            </td>

                            <td>
                                {formatDate(request.respondedAt)}
                            </td>
                        </tr>
                    ))}
                </tbody>
            </table>
        </div>
    )
}

export default LoanRequestsTable
