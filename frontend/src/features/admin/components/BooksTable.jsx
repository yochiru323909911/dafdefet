
import './BooksTable.css'

// טבלת ספרים עבור ממשק הניהול
// בהמשך יש לשלב אותה בתוך ManageBooksPage

const BooksTable = ({
    books,
    onRemove,
    loading = false
}) => {
    if (loading) {
        return <p className="admin-loading">טוען ספרים...</p>
    }

    if (!books || books.length === 0) {
        return <p className="admin-empty">לא נמצאו ספרים.</p>
    }

    return (
        <div className="admin-table-container">
            <table className="admin-table admin-books-table">
                <thead>
                    <tr>
                        <th>שם הספר</th>
                        <th>מחבר</th>
                        <th>קטגוריה</th>
                        <th>ז'אנר</th>
                        <th>דירוג</th>
                        <th>סטטוס</th>
                        <th>פעולות</th>
                    </tr>
                </thead>

                <tbody>
                    {books.map((book) => (
                        <tr key={book._id}>
                            <td>{book.title}</td>
                            <td>{book.author || '—'}</td>

                            <td>
                                {book.category?.name || '—'}
                            </td>

                            <td>
                                {book.genre?.name || '—'}
                            </td>

                            <td>
                                {Number(book.rating || 0).toFixed(1)} ⭐
                            </td>

                            <td>
                                <span className={
                                    book.isDeleted
                                        ? 'admin-status blocked'
                                        : 'admin-status active'
                                }>
                                    {book.isDeleted ? 'הוסר' : 'פעיל'}
                                </span>
                            </td>

                            <td>
                                {!book.isDeleted && (
                                    <button
                                        type="button"
                                        className="admin-action-button block-button"
                                        onClick={() => onRemove(book._id)}
                                    >
                                        הסר ספר
                                    </button>
                                )}
                            </td>
                        </tr>
                    ))}
                </tbody>
            </table>
        </div>
    )
}

export default BooksTable
