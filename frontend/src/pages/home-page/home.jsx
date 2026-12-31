
import "./Home.css";
import { useNavigate } from "react-router";
import { useEffect, useState } from "react";
import { getBooksHandler } from "../../features/catalog/catalog.api.js";
import BookCard from "../../features/catalog/components/BookCard.jsx";

function Home({
  stats = null,
  popularGenres = [],
  recommendedBooks = [],
  heroImage = null,
}) {
  const navigate = useNavigate();

  const [searchValue, setSearchValue] = useState("");
  const [latestBooks, setLatestBooks] = useState(recommendedBooks);
  const [loadingBooks, setLoadingBooks] = useState(true);

  useEffect(() => {
    const fetchLatestBooks = async () => {
      try {
        setLoadingBooks(true);

        const response = await getBooksHandler();

        const books =
          response?.data?.books ??
          response?.data?.data?.books ??
          response?.data?.data ??
          response?.data ??
          response?.books ??
          response;

        if (!Array.isArray(books)) {
          throw new Error("Invalid books response");
        }

        const sortedBooks = [...books].sort((a, b) => {
          return new Date(b.createdAt) - new Date(a.createdAt);
        });

        setLatestBooks(sortedBooks.slice(0, 3));
      } catch (error) {
        console.error("Failed to fetch latest books:", error);
      } finally {
        setLoadingBooks(false);
      }
    };

    fetchLatestBooks();
  }, []);

  return (
    <div className="home-page" dir="rtl">
      <main>
        {/* Hero Section */}
        <section className="hero-section">
          <div className="home-container hero-content">

            <div className="hero-text">
              <h1>
                השאלת ספרים בין שכנים,
                <br />
                בפשטות ובאמון
              </h1>

              <p className="hero-description">
                דפדפת מחברת בין קוראים בקהילה.
                חפשו ספר בקטלוג, שלחו בקשת השאלה
                ותיהנו מספרים חדשים בלי לקנות אותם.
              </p>

              <form
                className="hero-search"
                onSubmit={(e) => {
                  e.preventDefault();
                  navigate("/books-catalog", {
                    state: { searchValue },
                  });
                }}
              >
                <input
                  type="search"
                  value={searchValue}
                  onChange={(e) => setSearchValue(e.target.value)}
                  placeholder="חיפוש לפי שם ספר או מחבר..."
                />

                <button type="submit" className="btn btn-primary">
                  חיפוש בקטלוג
                </button>
              </form>

              {popularGenres.length > 0 && (
                <div className="popular-genres">
                  <span className="genres-label">
                    ז'אנרים פופולריים:
                  </span>

                  {popularGenres.map((genre) => (
                    <a
                      key={genre.id || genre.name}
                      href={`/books-catalog?genre=${encodeURIComponent(genre.name)}`}
                      className="genre-chip"
                    >
                      {genre.name}
                    </a>
                  ))}
                </div>
              )}
            </div>

                        
            <div className="hero-visual">
              <div className="hero-image-wrapper">
                <img
                  src="https://lh3.googleusercontent.com/aida/ALJJyrDr1Nrpm93qT0Inp6tyOBE-gvnKq_t9Di3igMGijT6QktsoYv_NG7WCGI8AjncL1Xb623d9dk1MmX9t9I1NR6bgYKIPDxSNMdgU_guu1rIxabo81IfzGUjGi3qj8QBzLtwDzVGc9VTb_8O0gfSUn31CJtJlEXO4w5UxGYOO6mhoGqTdmtR4SXvrh6TC7tl1KYQBjAgBer7DW3yzaczZVJhlgTXPN-0DrBFv6zYd9ayuvwCB-WxttMaoXw"
                  alt="ערימת ספרים מודפסים על שולחן עץ באור בוקר חם"
                  className="hero-image"
                />

                <div className="hero-stats">
                  <div className="stat-item">
                    <strong>50+</strong>
                    <span>ספרים בקטלוג</span>
                  </div>

                  <div className="stat-item">
                    <strong>14 יום</strong>
                    <span>תקופת השאלה</span>
                  </div>

                  <div className="stat-item">
                    <strong>48 שעות</strong>
                    <span>לשמירה לאיסוף</span>
                  </div>
                </div>
              </div>
            </div>

          </div>
        </section>

        <section className="recommended-section">
          <div className="home-container">

            <div className="section-header">
              <div>
                <h2>ספרים חדשים שעלו לאתר</h2>
                <p>
                  גלו ספרים שאולי עוד לא קראתם
                </p>
              </div>

              <a href="/books-catalog" className="catalog-link">
                לכל הקטלוג ←
              </a>
            </div>

            {loadingBooks ? (
              <div className="empty-books">
                <p>טוענים ספרים...</p>
              </div>
            ) : latestBooks.length > 0 ? (
              <div className="books-grid">

                {latestBooks.map((book) => (
                  <BookCard key={book._id} book={book}/>
                ))}

              </div>
            ) : (
              <div className="empty-books">
                <span>📚</span>
                <p>הספרים החדשים יוצגו כאן בקרוב</p>
                <a href="/books-catalog" className="text-link">
                  מעבר לקטלוג הספרים
                </a>
              </div>
            )}

          </div>
        </section>

        {/* How It Works */}
        <section className="how-it-works">
          <div className="home-container">

            <h2>איך מתבצעת ההשאלה בדפדפת?</h2>

            <div className="steps-grid">

              <div className="step-card">
                <span className="step-icon">➤</span>
                <h3>בקשה ואישור</h3>
                <p>
                  מצאתם ספר שמעניין אתכם?
                  שלחו בקשת השאלה והמתינו לאישור המשאיל.
                </p>
              </div>

              <div className="step-card">
                <span className="step-icon">📖</span>
                <h3>נהנים מהקריאה</h3>
                <p>
                  לאחר אישור הבקשה, תאמו איסוף עם המשאיל
                  ותיהנו מתקופת השאלה.
                </p>
              </div>

              <div className="step-card">
                <span className="step-icon">☆</span>
                <h3>מחזירים ומדרגים</h3>
                <p>
                  החזירו את הספר בסיום ההשאלה
                  ודרגו את חוויית ההשאלה.
                </p>
              </div>

            </div>
          </div>
        </section>

      </main>
    </div>
  );
}

export default Home;
