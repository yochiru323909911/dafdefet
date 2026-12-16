import { useEffect, useState } from 'react'
import { getBooksHandler } from '../catalog.api.js'
import { BookFilters } from '../components/BookFilters.jsx'

const CatalogPage = () => {
  const [books, setBooks] = useState([])
  const [loading, setLoading] = useState(true)
  const [searchTerm, setSearchTerm] = useState('')
  const [filteredBooks, setFilteredBooks] = useState([])

  useEffect(() => {
    const fetchBooks = async () => {
      setLoading(true)
      try {
        const data = await getBooksHandler()
        setBooks(data)
      } catch (error) {
        console.error('Error fetching books:', error)
      } finally {
        setLoading(false)
      }
    }
    fetchBooks()
  }, [])

  useEffect(() => {
    const filtered = books.filter((book) =>
      book.title.toLowerCase().includes(searchTerm.toLowerCase())
    )
    setFilteredBooks(filtered)
  }, [books, searchTerm])

  return (
    <>
      <h1>קטלוג הספרים</h1>
      <BookFilters searchTerm={searchTerm} onSearchTermChange={setSearchTerm} />

      {loading ? (
        <p>טוען...</p>
      ) : filteredBooks?.length > 0 ? (
        <ul>
          {filteredBooks.map((book) => (
            <li key={book.id}>{book.title}</li>
          ))}
        </ul>
      ) : (
        <p>אין ספרים זמינים.</p>
      )}
    </>
  )
}

export default CatalogPage