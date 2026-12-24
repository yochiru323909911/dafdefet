import { lazy, Suspense, useEffect, useMemo, useState } from 'react'
import { getBooksHandler, getCategories, getGenres } from '../catalog.api.js'
import BookFilters from '../components/BookFilters.jsx'
import BookCard from '../components/BookCard.jsx'
import './CatalogPage.css'

const BookMap = lazy(() => import('../components/BookMap.jsx'))

const CatalogPage = () => {
  const [books, setBooks] = useState([])
  const [loading, setLoading] = useState(true)
  const [searchTerm, setSearchTerm] = useState('')
  const [selectedCategories, setSelectedCategories] = useState([])
  const [selectedGenres, setSelectedGenres] = useState([])
  const [categories, setCategories] = useState([])
  const [genres, setGenres] = useState([])
  const [sortBy, setSortBy] = useState('title')
  const [onlyAvailable, setOnlyAvailable] = useState(false)

  useEffect(() => {
    const fetchBooks = async () => {
      setLoading(true)
      try {
        const data = await getBooksHandler({ includeCopies: true })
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

  const filteredBooks = useMemo(() => {
    const normalizedSearch = searchTerm.trim().toLowerCase()
    const filtered = books.filter((book) => {
      const matchesSearch = !normalizedSearch
        || book.title?.toLowerCase().includes(normalizedSearch)
        || book.author?.toLowerCase().includes(normalizedSearch)
      const bookCategoryId = String(book.category?._id || book.category || '')
      const bookGenreId = String(book.genre?._id || book.genre || '')
      const matchesCategory = selectedCategories.length === 0
        || selectedCategories.includes(bookCategoryId)
      const matchesGenre = selectedGenres.length === 0
        || selectedGenres.includes(bookGenreId)
      return matchesSearch && matchesCategory && matchesGenre
    })
    const sorted = [...filtered].sort((a, b) => {
      if (sortBy === 'author') {
        return (a.author || '').localeCompare(b.author || '', 'he')
      }
      if (sortBy === 'latest') {
        return new Date(b.createdAt || 0) - new Date(a.createdAt || 0)
      }
      return (a.title || '').localeCompare(b.title || '', 'he')
    })

    const availabilityFiltered = onlyAvailable
      ? sorted.filter((book) => book.copySummary
          ? book.copySummary.statusCounts.available > 0
          : book.availabilityStatus
            ? book.availabilityStatus === 'available'
            : book.status !== 'borrowed')
      : sorted
    return availabilityFiltered
  }, [books, searchTerm, selectedCategories, selectedGenres, sortBy, onlyAvailable])

  return (
    <main className="catalog-page" dir="rtl">
      <div className="catalog-page__container">
        <header className="catalog-header">
          <div>
            <h1>קטלוג ספרים</h1>
            <p>צפייה בכל הספרים בקהילה, סינון לפי ז&apos;אנר ומיון לפי שם הספר או המחבר</p>
          </div>
          {!loading && (
            <span className="catalog-count">מציג {filteredBooks.length} ספרים</span>
          )}
        </header>

        <BookFilters
          searchTerm={searchTerm}
          onSearchTermChange={setSearchTerm}
          selectedCategories={selectedCategories}
          onCategoriesChange={setSelectedCategories}
          selectedGenres={selectedGenres}
          onGenresChange={setSelectedGenres}
          sortBy={sortBy}
          onSortByChange={setSortBy}
          onlyAvailable={onlyAvailable}
          onOnlyAvailableChange={setOnlyAvailable}
          categories={categories}
          genres={genres}
        />

        <section className="catalog-map-preview" aria-labelledby="catalog-map-heading">
          <h2 id="catalog-map-heading">מפת הספרים</h2>
          <p>בשלב זה מוצגת מפת ישראל ללא סמנים.</p>
          <Suspense fallback={<div className="catalog-map-loading" role="status">טוען מפה...</div>}>
            <BookMap />
          </Suspense>
        </section>

        {loading ? (
          <div className="catalog-state" aria-live="polite">טוען ספרים...</div>
        ) : filteredBooks?.length > 0 ? (
          <section className="catalog-grid" aria-label="רשימת ספרים">
            {filteredBooks.map((book) => (
              <BookCard key={book._id} book={book} />
            ))}
          </section>
        ) : (
          <div className="catalog-state">
            <strong>לא נמצאו ספרים התואמים לחיפוש</strong>
            <span>נסו לבחור ז&apos;אנר אחר או לנקות את שדה החיפוש.</span>
          </div>
        )}
      </div>
    </main>
  )
}

export default CatalogPage