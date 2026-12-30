
import { useState } from 'react';
import './AiBookSearch.css';

const AiBookSearch = ({ onSearch, isLoading = false }) => {
  const [query, setQuery] = useState('');

  const handleSubmit = (event) => {
    event.preventDefault();

    const trimmedQuery = query.trim();

    if (!trimmedQuery || isLoading) {
      return;
    }

    onSearch(trimmedQuery);
  };

  return (
    <section className="ai-book-search" dir="rtl">
      <div className="ai-book-search__header">
        <div className="ai-book-search__title">
          <span className="ai-book-search__icon" aria-hidden="true">
            ✦
          </span>

          <div>
            <h2>עדיין לא יודעים איזה ספר בא לכם לקרוא?</h2>
            <p>
              תארו לנו איזה ספר אתם מחפשים, ונעזור לכם למצוא אופציות מתאימות.
            </p>
          </div>
        </div>
      </div>

      <form
        className="ai-book-search__form"
        onSubmit={handleSubmit}
      >
        <label
          htmlFor="ai-book-search-input"
          className="sr-only"
        >
          תיאור הספרים המבוקשים
        </label>

        <textarea
          id="ai-book-search-input"
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          placeholder="לדוגמה: אני מחפשת ספרי פנטזיה לנוער בדירוג 4 ומעלה, שזמינים להשאלה..."
          rows={2}
          maxLength={500}
          disabled={isLoading}
        />

        <div className="ai-book-search__footer">
          <span className="ai-book-search__hint">
            אפשר לכתוב בשפה חופשית, בדיוק כמו שהייתם מתארים לחבר.
          </span>

          <button
            type="submit"
            disabled={!query.trim() || isLoading}
          >
            {isLoading ? 'מחפשים...' : 'חיפוש באמצעות AI'}
          </button>
        </div>
      </form>
    </section>
  );
};

export default AiBookSearch;
