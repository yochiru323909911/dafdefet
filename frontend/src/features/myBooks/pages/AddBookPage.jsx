import { useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router';
import AddBookForm from '../components/AddBookForm.jsx';
import { createBook, createBookCopy } from '../myBooks.api.js';
import { findExistingBook, getCategories, getGenres, searchBooks } from '../../catalog/catalog.api.js';
import BookCard from '../../catalog/components/BookCard.jsx';
import './AddBookPage.css';

export default function AddBookPage() {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  const [existingCategories, setExistingCategories] = useState([]);
  const [existingGenres, setExistingGenres] = useState([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [searchResults, setSearchResults] = useState([]);
  const [searching, setSearching] = useState(false);
  const [selectedBook, setSelectedBook] = useState(null);
  const [showForm, setShowForm] = useState(false);
  const searchRequestRef = useRef(0);

  useEffect(() => {
    Promise.all([getCategories(), getGenres()])
      .then(([categories, genres]) => {
        setExistingCategories(categories);
        setExistingGenres(genres);
      })
      .catch((requestError) => {
        setError(requestError.message || 'טעינת קטגוריות וז׳אנרים נכשלה.');
      });
  }, []);

  useEffect(() => {
    const term = searchTerm.trim();
    if (!term) {
      setSearchResults([]);
      setSearching(false);
      return undefined;
    }

    const requestNumber = ++searchRequestRef.current;
    setSearching(true);

    const timeoutId = window.setTimeout(async () => {
      try {
        const results = await searchBooks(term);
        if (requestNumber === searchRequestRef.current) {
          setSearchResults(results);
          setError('');
        }
      } catch (requestError) {
        if (requestNumber === searchRequestRef.current) {
          setSearchResults([]);
          setError(requestError.message || 'חיפוש הספר נכשל.');
        }
      } finally {
        if (requestNumber === searchRequestRef.current) {
          setSearching(false);
        }
      }
    }, 300);

    return () => window.clearTimeout(timeoutId);
  }, [searchTerm]);

  const selectExistingBook = (book) => {
    setSelectedBook(book);
    setShowForm(true);
    setSearchResults([]);
  };

  const startNewBook = () => {
    setSelectedBook(null);
    setShowForm(true);
  };

  const addBook = async ({ title, author, imageFile, category, genre, condition }) => {
    setLoading(true);
    setMessage('');
    setError('');

    try {
      const normalizedTitle = title.trim();
      const normalizedAuthor = author.trim();
      const existing = selectedBook || await findExistingBook(normalizedTitle, normalizedAuthor);

      let book = existing;
      if (!book) {
        setMessage('הספר לא נמצא בקטלוג — יוצר את הספר...');
        book = await createBook({
          title: normalizedTitle,
          author: normalizedAuthor,
          category,
          genre,
        }, imageFile);
      } else {
        setMessage('הספר כבר קיים — יוצר עותק נוסף...');
      }

      const bookId = book?._id || book?.id;
      if (!bookId) {
        throw new Error('לא נמצא מזהה תקין לספר שנבחר.');
      }
      await createBookCopy(bookId, condition);
      navigate('/my-books', { state: { created: true } });
    } catch (requestError) {
      setError(requestError.message || 'יצירת הספר נכשלה.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="add-book-page" dir="rtl">
      <section className="add-book-card">
        <header>
          <p className="add-book-card__eyebrow">הספרייה שלי</p>
          <h1>הוספת ספר</h1>
        </header>

        {message && <div className="add-book-alert add-book-alert--info">{message}</div>}
        {error && <div className="add-book-alert add-book-alert--error">{error}</div>}

        {!showForm ? (
          <div className="book-search-step">
            <div className="book-search">
              <label htmlFor="book-search-input">חיפוש ספר קיים</label>
              <div className="book-search__row">
                <input
                  id="book-search-input"
                  value={searchTerm}
                  onChange={(event) => setSearchTerm(event.target.value)}
                  placeholder="שם הספר או חלק ממנו..."
                />
                {searching && <span className="book-search__status">מחפש...</span>}
              </div>
            </div>

            {searchResults.length > 0 && (
              <div className="book-search-results">
                <p className="book-search-results__title">נמצאו ספרים קיימים</p>
                {searchResults.map((book) => (
                  <BookCard
                    key={book._id || book.id}
                    book={book}
                    onSelect={selectExistingBook}
                    compact
                  />
                ))}
              </div>
            )}

            {searchTerm.trim() && !searching && searchResults.length === 0 && (
              <p className="book-search-empty">לא נמצאו ספרים תואמים.</p>
            )}

            <button type="button" className="new-book-button" onClick={startNewBook}>
              הספר לא מופיע — הוסף ספר חדש
            </button>
          </div>
        ) : (
          <>
            {selectedBook && (
              <>
                <div className="selected-book-banner">
                  ספר קיים נבחר. ניתן לערוך רק את פרטי העותק.
                  <button type="button" onClick={() => setShowForm(false)}>חפש ספר אחר</button>
                </div>
                <BookCard book={selectedBook} compact readOnly />
              </>
            )}
            <AddBookForm
              onSubmit={addBook}
              loading={loading}
              categories={existingCategories}
              genres={existingGenres}
              initialBook={selectedBook}
            />
          </>
        )}
      </section>
    </main>
  );
}