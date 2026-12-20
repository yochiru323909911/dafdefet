import { useNavigate } from 'react-router'
import './BookCard.css'

const BookCard = ({ book, onSelect, compact = false, readOnly = false }) => {
    const navigate = useNavigate()

    const openBook = () => {
        if (readOnly) return
        if (onSelect) {
            onSelect(book)
            return
        }
        navigate(`/books-catalog/${book._id}`)
    }

    return (
        <button type="button" disabled={readOnly} className={`book-card${compact ? ' book-card--compact' : ''}`} onClick={openBook}>
        <h2>{book.title}</h2>
        <p>{book.author}</p>
        </button>
    )
}

export default BookCard