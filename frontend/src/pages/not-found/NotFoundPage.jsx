import { Link } from "react-router";
import "./not-found.css";

const NotFoundPage = () => {
  return (
    <main className="not-found-page" dir="rtl">
      <div className="not-found-container">
        <div className="not-found-card">

          <div className="not-found-illustration">
            <div className="book-decoration">
              📚
            </div>

            <div className="not-found-number">
              404
            </div>

          </div>

          <div className="not-found-content">
            <span className="not-found-label">
              אופס... העמוד לא נמצא
            </span>

            <h1>
              נראה שהעמוד הזה
              <br />
              הלך לאיבוד בין המדפים
            </h1>

            <p>
              העמוד שחיפשת לא קיים או שהכתובת שהזנת אינה נכונה.
            </p>

            <div className="not-found-actions">
              <Link to="/" className="btn btn-primary">
                חזרה לעמוד הבית
              </Link>

              <Link to="/books-catalog" className="btn btn-secondary">
                מעבר לקטלוג הספרים
              </Link>
            </div>
          </div>

          <div className="not-found-footer">
            <span>📚</span>
            בדפדפת תמיד יש עוד משהו מעניין לגלות
          </div>

        </div>
      </div>
    </main>
  );
};

export default NotFoundPage;
