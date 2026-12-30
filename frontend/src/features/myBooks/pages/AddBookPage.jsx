import { useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router';
import AddBookForm from '../components/AddBookForm.jsx';
import { createBook, createBookCopy } from '../myBooks.api.js';
import {
  findExistingBook,
  getCategories,
  getGenres,
  searchBooks,
  searchGoogleBooks,
} from '../../catalog/catalog.api.js';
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
  const [googleBooksResults, setGoogleBooksResults] = useState([]);
  const [googleBooksSearching, setGoogleBooksSearching] = useState(false);
  const [selectedGoogleBook, setSelectedGoogleBook] = useState(null);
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
      setGoogleBooksResults([]);
      setSearching(false);
      setGoogleBooksSearching(false);
      return undefined;
    }

    const requestNumber = ++searchRequestRef.current;
    const controller = new AbortController();

    setSearching(true);
    setGoogleBooksSearching(false);
    setSearchResults([]);
    setGoogleBooksResults([]);
    setError('');

    const timeoutId = window.setTimeout(async () => {
      try {
        const results = await searchBooks(term);

        if (requestNumber !== searchRequestRef.current) {
          return;
        }

        setSearchResults(results);

        if (results.length === 0) {
          setGoogleBooksSearching(true);

          const googleResults = await searchGoogleBooks(term, {
            signal: controller.signal,
          });

          if (requestNumber === searchRequestRef.current) {
            setGoogleBooksResults(googleResults);
          }
        }
      } catch (requestError) {
        if (
          requestNumber === searchRequestRef.current
          && requestError.name !== 'AbortError'
        ) {
          setSearchResults([]);
          setGoogleBooksResults([]);
          setError(requestError.message || 'חיפוש הספר נכשל.');
        }
      } finally {
        if (requestNumber === searchRequestRef.current) {
          setSearching(false);
          setGoogleBooksSearching(false);
        }
      }
    }, 300);

    return () => {
      window.clearTimeout(timeoutId);
      controller.abort();
    };
  }, [searchTerm]);

  const selectExistingBook = (book) => {
    setSelectedBook(book);
    setSelectedGoogleBook(null);
    setShowForm(true);
    setSearchResults([]);
  };

  const selectGoogleBook = (book) => {
    setSelectedBook(null);
    setSelectedGoogleBook(book);
    setShowForm(true);
    setSearchResults([]);
    setGoogleBooksResults([]);
  };

  const startNewBook = () => {
    setSelectedBook(null);
    setSelectedGoogleBook(null);
    setShowForm(true);
  };

  const addBook = async ({
    title,
    author,
    imageFile,
    imageUrl,
    description,
    category,
    genre,
    condition,
  }) => {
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
        const bookData = {
          title: normalizedTitle,
          author: normalizedAuthor,
          category,
          genre,
        };

        if (description?.trim()) {
          bookData.description = description.trim();
        }

        if (imageUrl?.trim()) {
          bookData.imageUrl = imageUrl.trim();
        }

        book = await createBook(bookData, imageFile);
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

  const mapGoogleBookToBookCard = (googleBook) => ({
    _id: `google-${googleBook.googleBooksId}`,
    title: googleBook.title,
    author: googleBook.author,
    imageUrl: googleBook.imageUrl,
    genreName: 'ספר מ-Google Books',
    category: null,
    availabilityStatus: 'unavailable',
})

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

            {googleBooksResults.length > 0 && (
            <div className="book-search-results">
                <p className="book-search-results__title">
                    ספרים שנמצאו ב-Google Books
                </p>

                {googleBooksResults.map((book) => (
                    <BookCard
                        key={book.googleBooksId}
                        book={mapGoogleBookToBookCard(book)}
                        readOnly
                        onSelect={() => selectGoogleBook(book)}
                    />
                  ))}
                </div>)}   

            {searchTerm.trim()
              && !searching
              && !googleBooksSearching
              && searchResults.length === 0
              && googleBooksResults.length === 0 && (
                <p className="book-search-empty">
                  לא נמצאו ספרים תואמים. ניתן להוסיף ספר באופן ידני.
                </p>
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
              suggestedBook={selectedGoogleBook}
            />
          </>
        )}
      </section>
    </main>
  );
}