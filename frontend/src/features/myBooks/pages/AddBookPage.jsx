
import { useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router';
import AddBookForm from '../components/AddBookForm.jsx';
import { createBook, createBookCopy } from '../myBooks.api.js';
import {
  findExistingBook,
  getCategories,
  getGenres,
  searchBooks
} from '../../catalog/catalog.api.js';
import BookCard from '../../catalog/components/BookCard.jsx';
import AppDialog from '../../../components/common/AppDialog.jsx';
import './AddBookPage.css';

export default function AddBookPage() {
  const navigate = useNavigate();

  const [loading, setLoading] = useState(false);
  const [dialog, setDialog] = useState({
    isOpen: false,
    type: 'info',
    title: '',
    message: '',
  });

  const [existingCategories, setExistingCategories] = useState([]);
  const [existingGenres, setExistingGenres] = useState([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [searchResults, setSearchResults] = useState([]);
  const [searching, setSearching] = useState(false);
  const [selectedBook, setSelectedBook] = useState(null);
  const [showForm, setShowForm] = useState(false);

  const searchRequestRef = useRef(0);

  const closeDialog = () => {
    setDialog((prev) => ({
      ...prev,
      isOpen: false,
    }));
  };

  useEffect(() => {
    Promise.all([getCategories(), getGenres()])
      .then(([categories, genres]) => {
        setExistingCategories(categories);
        setExistingGenres(genres);
      })
      .catch((requestError) => {
        setDialog({
          isOpen: true,
          type: 'error',
          title: 'טעינת הנתונים נכשלה',
          message: requestError.message || 'טעינת קטגוריות וז׳אנרים נכשלה.',
        });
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
        }
      } catch (requestError) {
        if (requestNumber === searchRequestRef.current) {
          setSearchResults([]);

          setDialog({
            isOpen: true,
            type: 'error',
            title: 'החיפוש נכשל',
            message: requestError.message || 'חיפוש הספר נכשל.',
          });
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

  const addBook = async ({
    title,
    author,
    imageFile,
    category,
    genre,
    condition,
  }) => {
    setLoading(true);

    try {
      const normalizedTitle = title.trim();
      const normalizedAuthor = author.trim();

      const existing = selectedBook ||
        await findExistingBook(normalizedTitle, normalizedAuthor);

      let book = existing;

      if (!book) {
        book = await createBook({
          title: normalizedTitle,
          author: normalizedAuthor,
          category,
          genre,
        }, imageFile);
      }

      const bookId = book?._id || book?.id;

      if (!bookId) {
        throw new Error('לא נמצא מזהה תקין לספר שנבחר.');
      }

      await createBookCopy(bookId, condition);

      setDialog({
        isOpen: true,
        type: 'success',
        title: 'הספר נוסף בהצלחה!',
        message: 'הספר והעותק שלו נוספו לספרייה שלך.',
        onConfirm: () => navigate('/my-books', {
          state: { created: true },
        }),
      });

    } catch (requestError) {
      setDialog({
        isOpen: true,
        type: 'error',
        title: 'הוספת הספר נכשלה',
        message: requestError.message || 'יצירת הספר נכשלה.',
      });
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

        {!showForm ? (
          <div className="book-search-step">
            <div className="book-search">
              <label htmlFor="book-search-input">
                חיפוש ספר קיים
              </label>

              <div className="book-search__row">
                <input
                  id="book-search-input"
                  value={searchTerm}
                  onChange={(event) => setSearchTerm(event.target.value)}
                  placeholder="שם הספר או חלק ממנו..."
                />

                {searching && (
                  <span className="book-search__status">
                    מחפש...
                  </span>
                )}
              </div>
            </div>

            {searchResults.length > 0 && (
              <div className="book-search-results">
                <p className="book-search-results__title">
                  נמצאו ספרים קיימים
                </p>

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
              <p className="book-search-empty">
                לא נמצאו ספרים תואמים.
              </p>
            )}

            <button
              type="button"
              className="new-book-button"
              onClick={startNewBook}
            >
              הספר לא מופיע — הוסף ספר חדש
            </button>
          </div>
        ) : (
          <>
            {selectedBook && (
              <>
                <div className="selected-book-banner">
                  ספר קיים נבחר. ניתן לערוך רק את פרטי העותק.

                  <button
                    type="button"
                    onClick={() => setShowForm(false)}
                  >
                    חפש ספר אחר
                  </button>
                </div>

                <BookCard
                  book={selectedBook}
                  compact
                  readOnly
                />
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

      <AppDialog
        isOpen={dialog.isOpen}
        type={dialog.type}
        title={dialog.title}
        message={dialog.message}
        onConfirm={dialog.onConfirm || closeDialog}
      />
    </main>
  );
}