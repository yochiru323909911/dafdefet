import { useNavigate } from 'react-router'
import './BookCard.css'

const BookCard = ({ book }) => {
    const navigate = useNavigate()

    return (
        <div className="book-card" onClick={() => navigate(`/books-catalog/${book.id}`)}>
        <h2>{book.title}</h2>
        <p>{book.author}</p>
        </div>
    )
}

export default BookCard