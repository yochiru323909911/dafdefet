
import './LoansTable.css'

// טבלת השאלות עבור ממשק הניהול
// בהמשך יש לשלב אותה בתוך ManageLoansPage

const formatDate = (date) => {
    if (!date) return '—'

    return new Date(date).toLocaleDateString('he-IL')
}

const LoansTable = ({
    loans,
    loading = false
}) => {
    if (loading) {
        return <p className="admin-loading">טוען השאלות...</p>
    }

    if (!loans || loans.length === 0) {
        return <p className="admin-empty">לא נמצאו השאלות.</p>
    }

    const statusLabels = {
        AwaitingPickup: 'ממתינה לאיסוף',
        Active: 'פעילה',
        Returned: 'הוחזרה',
        Expired: 'פג תוקף',
        Canceled: 'בוטלה'
    }

    return (
        <div className="admin-table-container">
            <table className="admin-table">
                <thead>
                    <tr>
                        <th>ספר</th>
                        <th>שואל</th>
                        <th>משאיל</th>
                        <th>סטטוס</th>
                        <th>תאריך איסוף</th>
                        <th>תאריך החזרה מתוכנן</th>
                        <th>תאריך החזרה בפועל</th>
                    </tr>
                </thead>

                <tbody>
                    {loans.map((loan) => (
                        <tr key={loan._id}>
                            <td>
                                {loan.bookCopyId?.bookId?.title || '—'}
                            </td>

                            <td>
                                {loan.borrowerId?.fullName || '—'}
                            </td>

                            <td>
                                {loan.lenderId?.fullName || '—'}
                            </td>

                            <td>
                                <span className="admin-status active">
                                    {statusLabels[loan.status] || loan.status}
                                </span>
                            </td>

                            <td>{formatDate(loan.pickedUpAt)}</td>

                            <td>{formatDate(loan.dueDate)}</td>

                            <td>{formatDate(loan.returnedAt)}</td>
                        </tr>
                    ))}
                </tbody>
            </table>
        </div>
    )
}

export default LoansTable
