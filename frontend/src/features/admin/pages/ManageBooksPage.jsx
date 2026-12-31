
import { useCallback, useEffect, useState } from 'react'
import {
    getAllBooks,
    removeBook
} from '../admin.api.js'

import BooksTable from '../components/BooksTable.jsx'
import './adminPages.css'

// עמוד ניהול ספרים בממשק הניהול
const ManageBooksPage = () => {
    const [books, setBooks] = useState([])
    const [loading, setLoading] = useState(true)
    const [error, setError] = useState('')

    // טעינת כל הספרים מהשרת
    const fetchBooks = useCallback(async () => {
        try {
            setLoading(true)
            setError('')

            const data = await getAllBooks()
            setBooks(data)
        } catch (err) {
            console.error('Failed to load books:', err)
            setError('לא ניתן לטעון את רשימת הספרים.')
        } finally {
            setLoading(false)
        }
    }, [])

    useEffect(() => {
        fetchBooks()
    }, [fetchBooks])

    // הסרת ספר
    const handleRemoveBook = async (bookId) => {
        const confirmed = window.confirm(
            'האם את בטוחה שברצונך להסיר את הספר?'
        )

        if (!confirmed) return

        try {
            setError('')
            await removeBook(bookId)
            await fetchBooks()
        } catch (err) {
            console.error('Failed to remove book:', err)
            setError('לא ניתן להסיר את הספר.')
        }
    }

    return (
        <div className="admin-page">
            <div className="admin-page-header">
                <h1>ניהול ספרים</h1>
                <p>
                    בעמוד זה ניתן לצפות בספרים הקיימים במערכת
                    ולהסיר ספרים לפי הצורך.
                </p>
            </div>

            {error && (
                <p className="admin-error">
                    {error}
                </p>
            )}

            <BooksTable
                books={books}
                onRemove={handleRemoveBook}
                loading={loading}
            />
        </div>
    )
}

export default ManageBooksPage
