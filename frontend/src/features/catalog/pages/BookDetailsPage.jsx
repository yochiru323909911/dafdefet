
import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router'
import { getBookById, getBookCopies } from '../catalog.api.js'
import { getBookReviews } from '../../reviews/reviews.api.js'
import { getAssetUrl } from '../../../services/api'
import CopyList from '../components/CopyList.jsx'
import ReviewList from '../../reviews/components/ReviewList.jsx'
import './BookDetailsPage.css'

const BookDetailsPage = () => {
  const { id } = useParams()
  const [book, setBook] = useState(null)
  const [copies, setCopies] = useState([])
  const [reviews, setReviews] = useState([])
  const [reviewsLoading, setReviewsLoading] = useState(true)
  const [reviewsError, setReviewsError] = useState('')
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const fetchBookDetails = async () => {
      try {
        const [bookData, copiesData] = await Promise.all([
          getBookById(id),
          getBookCopies(id),
        ])
        setBook(bookData)
        setCopies(copiesData)
      } catch (error) {
        console.error('Error fetching book details:', error)
        setBook(null)
        setCopies([])
      } finally {
        setLoading(false)
      }
    }

    fetchBookDetails()
  }, [id])

  useEffect(() => {
    const fetchReviews = async () => {
      setReviewsLoading(true)
      setReviewsError('')

      try {
        const reviewsData = await getBookReviews(id)
        setReviews(Array.isArray(reviewsData) ? reviewsData : [])
      } catch (error) {
        console.error('Error fetching book reviews:', error)
        setReviewsError('לא ניתן לטעון את הביקורות כרגע.')
        setReviews([])
      } finally {
        setReviewsLoading(false)
      }
    }

    fetchReviews()
  }, [id])

  const cover = getAssetUrl(book?.coverUrl || book?.imageUrl || book?.cover)
  const genre = book?.genre?.name || book?.genreName || 'ז׳אנר לא ידוע'
  const category = book?.category?.name || book?.categoryName
  const availableCopies = copies.filter(
    (copy) => copy.availabilityStatus === 'available'
  )

  return (
    <main className="book-details-page" dir="rtl">
      <div className="book-details-page__container">
        {loading ? (
          <div className="book-details-state" aria-live="polite">
            טוען פרטי ספר...
          </div>
        ) : book ? (
          <>
            <nav className="book-details-breadcrumb" aria-label="ניווט">
              <Link to="/">ראשי</Link>
              <span aria-hidden="true">/</span>
              <Link to="/books-catalog">קטלוג ספרים</Link>
              <span aria-hidden="true">/</span>
              <span>{book.title}</span>
            </nav>

            <div className="book-details-layout">
              <aside className="book-details-aside" aria-label="פרטי הספר">
                <div className="book-details-cover">
                  {cover ? (
                    <img src={cover} alt={`כריכת ${book.title}`} />
                  ) : (
                    <span className="book-details-cover__initial">
                      {book.title?.slice(0, 1) || 'ס׳'}
                    </span>
                  )}
                </div>

                <div className="book-details-facts">
                  {category && (
                    <div>
                      <span>קטגוריה</span>
                      <strong>{category}</strong>
                    </div>
                  )}

                  <div>
                    <span>ז׳אנר</span>
                    <strong>{genre}</strong>
                  </div>

                  {(book.publisher || book.publicationYear || book.year) && (
                    <div>
                      <span>הוצאה ושנה</span>
                      <strong>
                        {[
                          book.publisher?.name || book.publisher,
                          book.publicationYear || book.year,
                        ]
                          .filter(Boolean)
                          .join(' • ')}
                      </strong>
                    </div>
                  )}

                  {(book.pages || book.pageCount) && (
                    <div>
                      <span>עמודים</span>
                      <strong>{book.pages || book.pageCount}</strong>
                    </div>
                  )}
                </div>
              </aside>

              <section
                className="book-details-main"
                aria-labelledby="book-title"
              >
                <div className="book-details-hero">
                  <div className="book-details-meta">
                    <span
                      className={`book-details-status ${
                        availableCopies.length > 0
                          ? 'book-details-status--available'
                          : 'book-details-status--unavailable'
                      }`}
                    >
                      {availableCopies.length > 0 ? (
                        <>
                          <svg viewBox="0 0 24 24" aria-hidden="true">
                            <path d="M12 22a10 10 0 1 1 10-10 10 10 0 0 1-10 10zm-1-5.2l7-7-1.8-1.8-5.2 5.2-2.2-2.2-1.8 1.8z" />
                          </svg>
                          עותק זמין להשאלה
                        </>
                      ) : (
                        'כרגע אין עותק זמין'
                      )}
                    </span>

                    {book.ratingCount > 0 ? (
                      <span className="book-details-rating">
                        <strong>★ {book.rating}</strong>
                        <span>({book.ratingCount} דירוגים)</span>
                      </span>
                    ) : (
                      <span className="book-details-rating">
                        <strong>אין דירוג</strong>
                      </span>
                    )}
                  </div>

                  <div>
                    <h1 id="book-title">{book.title}</h1>
                    {book.author && (
                      <p className="book-details-author">{book.author}</p>
                    )}
                    {book.description && (
                      <p className="book-details-description">
                        {book.description}
                      </p>
                    )}
                  </div>
                </div>

                <CopyList copies={copies} />

                <section className="book-details-reviews">
                  <h2>ביקורות על הספר</h2>
                  <ReviewList
                    reviews={reviews}
                    loading={reviewsLoading}
                    error={reviewsError}
                    emptyMessage="עדיין אין ביקורות על הספר."
                  />
                </section>
              </section>
            </div>
          </>
        ) : (
          <div className="book-details-state">
            <strong>ספר לא קיים</strong>
            <Link to="/books-catalog">חזרה לקטלוג</Link>
          </div>
        )}
      </div>
    </main>
  )
}

export default BookDetailsPage
