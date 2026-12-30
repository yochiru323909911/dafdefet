
import { lazy, Suspense, useEffect, useMemo, useState } from 'react'
import {
  getBookMapLocations,
  getBooksHandler,
  getCategories,
  getGenres,
} from '../catalog.api.js'
import { aiBookSearch } from '../../aiSearch/aiSearch.api.js'
import BookFilters from '../components/BookFilters.jsx'
import BookCard from '../components/BookCard.jsx'
import { useLocation } from 'react-router'
import './CatalogPage.css'
import AiBookSearch from '../../aiSearch/AiBookSearch.jsx'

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
  const [viewMode, setViewMode] = useState('list')
  const [mapLocations, setMapLocations] = useState([])
  const [mapLoading, setMapLoading] = useState(false)
  const [mapError, setMapError] = useState('')

  // AI search states
  const [aiBooks, setAiBooks] = useState([])
  const [aiLoading, setAiLoading] = useState(false)
  const [aiError, setAiError] = useState('')
  const [aiSearchActive, setAiSearchActive] = useState(false)

  const location = useLocation()

  useEffect(() => {
    setSearchTerm(location.state?.searchValue || '')
  }, [location.state])

  // Fetch books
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

  // Fetch categories and genres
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

  // Fetch map locations
  useEffect(() => {
    if (viewMode !== 'map') {
      return undefined
    }

    const controller = new AbortController()

    const timeoutId = setTimeout(async () => {
      setMapLoading(true)
      setMapError('')
      setMapLocations([])

      try {
        const locations = await getBookMapLocations({
          search: searchTerm,
          categories: selectedCategories,
          genres: selectedGenres,
          onlyAvailable,
          sortBy,
        }, { signal: controller.signal })

        if (!controller.signal.aborted) {
          setMapLocations(locations)
        }
      } catch (error) {
        if (controller.signal.aborted) {
          return
        }

        console.error('Error fetching book map locations:', error)
        setMapError('לא ניתן לטעון את מיקומי המשאילים. נסו שוב.')
      } finally {
        if (!controller.signal.aborted) {
          setMapLoading(false)
        }
      }
    }, 250)

    return () => {
      clearTimeout(timeoutId)
      controller.abort()
    }
  }, [
    viewMode,
    searchTerm,
    selectedCategories,
    selectedGenres,
    onlyAvailable,
    sortBy,
  ])

  // Regular catalog filtering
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
  }, [
    books,
    searchTerm,
    selectedCategories,
    selectedGenres,
    sortBy,
    onlyAvailable,
  ])

  // Reset AI results when regular filters change
  const updateMapFilter = (updateFilter) => (value) => {
    updateFilter(value)

    setAiSearchActive(false)
    setAiError('')

    if (viewMode === 'map') {
      setMapLoading(true)
      setMapError('')
      setMapLocations([])
    }
  }

  // AI search request
  const handleAiSearch = async (query) => {
    setAiLoading(true)
    setAiError('')
    setAiSearchActive(true)

    try {
      const response = await aiBookSearch({ query })
      setAiBooks(response.data)
    } catch (error) {
      console.error('AI book search failed:', error)

      setAiBooks([])
      setAiError(
        error.response?.data?.message ||
        'אירעה שגיאה בחיפוש. נסו שוב.'
      )
    } finally {
      setAiLoading(false)
    }
  }

  // Determine which books should be displayed
  const displayedBooks = aiSearchActive
    ? aiBooks
    : filteredBooks

  return (
    <main className="catalog-page" dir="rtl">
      <div className="catalog-page__container">

        <header className="catalog-header">
          <div>
            <h1>קטלוג ספרים</h1>
            <p>
              צפייה בכל הספרים בקהילה, סינון לפי ז&apos;אנר ומיון לפי שם הספר או המחבר
            </p>
          </div>

          {(viewMode === 'map' || !loading) && (
            <span className="catalog-count">
              {viewMode === 'map'
                ? mapLoading
                  ? 'טוען משאילים...'
                  : mapError
                    ? 'לא ניתן לטעון את המפה'
                    : `מציג ${mapLocations.length} משאילים`
                : `מציג ${displayedBooks.length} ספרים`}
            </span>
          )}
        </header>

        <BookFilters
          searchTerm={searchTerm}
          onSearchTermChange={updateMapFilter(setSearchTerm)}
          selectedCategories={selectedCategories}
          onCategoriesChange={updateMapFilter(setSelectedCategories)}
          selectedGenres={selectedGenres}
          onGenresChange={updateMapFilter(setSelectedGenres)}
          sortBy={sortBy}
          onSortByChange={updateMapFilter(setSortBy)}
          onlyAvailable={onlyAvailable}
          onOnlyAvailableChange={updateMapFilter(setOnlyAvailable)}
          categories={categories}
          genres={genres}
        />

        <AiBookSearch
          onSearch={handleAiSearch}
          isLoading={aiLoading}
        />

        <div className="catalog-view-toggle" role="group" aria-label="תצוגת הקטלוג">
          <button
            type="button"
            className={viewMode === 'list' ? 'catalog-view-toggle__button is-active' : 'catalog-view-toggle__button'}
            aria-pressed={viewMode === 'list'}
            onClick={() => setViewMode('list')}
          >
            כרטיסים
          </button>

          <button
            type="button"
            className={viewMode === 'map' ? 'catalog-view-toggle__button is-active' : 'catalog-view-toggle__button'}
            aria-pressed={viewMode === 'map'}
            onClick={() => {
              if (viewMode === 'map') {
                return
              }

              setMapLoading(true)
              setMapError('')
              setMapLocations([])
              setViewMode('map')
            }}
          >
            מפה
          </button>
        </div>

        {viewMode === 'map' ? (
          <section className="catalog-map-preview" aria-labelledby="catalog-map-heading">
            <h2 id="catalog-map-heading">מפת הספרים</h2>
            <p>כל סמן מייצג משאיל עם ספרים זמינים התואמים לפילטרים.</p>

            <Suspense fallback={<div className="catalog-map-loading" role="status">טוען מפה...</div>}>
              <BookMap
                locations={mapLocations}
                loading={mapLoading}
                error={mapError}
              />
            </Suspense>
          </section>
        ) : (
          loading ? (
            <div className="catalog-state" aria-live="polite">
              טוען ספרים...
            </div>
          ) : aiLoading ? (
            <div className="catalog-state" aria-live="polite">
              מחפשים ספרים מתאימים...
            </div>
          ) : aiSearchActive && aiError ? (
            <div className="catalog-state" role="alert">
              {aiError}
            </div>
          ) : displayedBooks.length > 0 ? (
            <section className="catalog-grid" aria-label="רשימת ספרים">
              {filteredBooks.map((book) => (
                <BookCard key={book._id} book={book} statusView={true}/>))}
              {displayedBooks.map((book) => (
                <BookCard key={book._id} book={book} />
              ))}
            </section>
          ) : (
            <div className="catalog-state">
              <strong>לא נמצאו ספרים התואמים לחיפוש</strong>
              <span>נסו לנסח מחדש את החיפוש.</span>
            </div>
          )
        )}

      </div>
    </main>
  )
}

export default CatalogPage
