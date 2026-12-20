import { useEffect, useState } from 'react'
import { getBooksHandler, getCategories, getGenres } from '../catalog.api.js'
import BookFilters from '../components/BookFilters.jsx'
import BookCard from '../components/BookCard.jsx'

const CatalogPage = () => {
  const [books, setBooks] = useState([])
  const [loading, setLoading] = useState(true)
  const [searchTerm, setSearchTerm] = useState('')
  const [filteredBooks, setFilteredBooks] = useState([])
  const [author, setAuthor] = useState('')
  const [category, setCategory] = useState('')
  const [genre, setGenre] = useState('')
  const [categories, setCategories] = useState([])
  const [genres, setGenres] = useState([])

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
    Promise.all([getCategories(), getGenres()])
      .then(([categoryOptions, genreOptions]) => {
        setCategories(categoryOptions)
        setGenres(genreOptions)
      })
      .catch((error) => {
        console.error('Error fetching catalog filters:', error)
      })
  }, [])

  useEffect(() => {
    const normalizedSearch = searchTerm.trim().toLowerCase()
    const normalizedAuthor = author.trim().toLowerCase()
    const filtered = books.filter((book) => {
      const matchesSearch = !normalizedSearch
        || book.title?.toLowerCase().includes(normalizedSearch)
      const matchesAuthor = !normalizedAuthor
        || book.author?.toLowerCase().includes(normalizedAuthor)
      const bookCategoryId = book.category?._id || book.category
      const bookGenreId = book.genre?._id || book.genre
      const matchesCategory = !category || bookCategoryId === category
      const matchesGenre = !genre || bookGenreId === genre
      return matchesSearch && matchesAuthor && matchesCategory && matchesGenre
    })
    setFilteredBooks(filtered)
  }, [books, searchTerm, author, category, genre])

  return (
    <>
      <h1>קטלוג הספרים</h1>
      <BookFilters
        searchTerm={searchTerm}
        onSearchTermChange={setSearchTerm}
        author={author}
        onAuthorChange={setAuthor}
        category={category}
        onCategoryChange={setCategory}
        genre={genre}
        onGenreChange={setGenre}
        categories={categories}
        genres={genres}
      />

      {loading ? (
        <p>טוען...</p>
      ) : filteredBooks?.length > 0 ? (
        <ul>
          {filteredBooks.map((book) => (
            <BookCard key={book._id} book={book}/>
          ))}
        </ul>
      ) : (
        <p>אין ספרים זמינים.</p>
      )}
    </>
  )
}

export default CatalogPage