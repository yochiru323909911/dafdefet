
import "./Home.css";
import { useNavigate } from "react-router";
import { useState } from "react";

function Home({
  stats = null,
  popularGenres = [],
  recommendedBooks = [],
  heroImage = null,
}) {

    const navigate = useNavigate();
    const [searchValue, setSearchValue] = useState("");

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
                {heroImage ? (
                  <img
                    src={heroImage}
                    alt="ספרים בספרייה"
                    className="hero-image"
                  />
                ) : (
                  <div className="hero-image-placeholder">
                    <span>📚</span>
                    <p>עולם של ספרים מחכה לכם</p>
                  </div>
                )}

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

        {/* Recommended Books */}
        <section className="recommended-section">
          <div className="home-container">

            <div className="section-header">
              <div>
                <h2>ספרים מומלצים השבוע</h2>
                <p>
                  גלו ספרים שאולי תאהבו לקרוא
                </p>
              </div>

              <a href="/books-catalog" className="catalog-link">
                לכל הקטלוג ←
              </a>
            </div>

            {recommendedBooks.length > 0 ? (
              <div className="books-grid">

                {recommendedBooks.map((book) => (
                  <a
                    key={book._id || book.id}
                    href={`/book-details/${book._id || book.id}`}
                    className="book-card"
                  >
                    <div className="book-cover-wrapper">
                      {book.image ? (
                        <img
                          src={book.image}
                          alt={`כריכת הספר ${book.title}`}
                          className="book-cover"
                        />
                      ) : (
                        <div className="book-cover-placeholder">
                          📖
                        </div>
                      )}
                    </div>

                    <div className="book-info">

                      <div className="book-meta">
                        <span className="book-category">
                          {book.category}
                        </span>

                        {book.availability && (
                          <span
                            className={`availability-badge ${
                              book.availability === "AVAILABLE"
                                ? "available"
                                : "unavailable"
                            }`}
                          >
                            {book.availability === "AVAILABLE"
                              ? "זמין"
                              : "לא זמין"}
                          </span>
                        )}
                      </div>

                      <h3>{book.title}</h3>

                      <p className="book-author">
                        {book.author}
                      </p>

                    </div>

                    {(book.rating != null ||
                      book.ownerRating != null) && (
                      <div className="book-ratings">

                        {book.rating != null && (
                          <span>
                            ★ {book.rating}
                          </span>
                        )}

                        {book.ownerRating != null && (
                          <span>
                            דירוג משאיל: {book.ownerRating}
                          </span>
                        )}

                      </div>
                    )}

                  </a>
                ))}

              </div>
            ) : (
              <div className="empty-books">
                <span>📚</span>
                <p>הספרים המומלצים יוצגו כאן בקרוב</p>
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
