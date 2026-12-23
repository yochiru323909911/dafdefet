import { BOOK_COPY_CONDITIONS, BOOK_COPY_STATUSES } from '../../../utils/constants.js'

const formatAddress = (owner) => {
  if (!owner) return 'מיקום לא צוין'
  const neighborhood = owner.address?.neighborhood
  const streetAddress = [
    owner.address?.street,
    owner.address?.houseNumber,
  ].filter(Boolean).join(' ')
  return [neighborhood, owner.city, streetAddress].filter(Boolean).join(' · ') || 'מיקום לא צוין'
}

const getCopyStatusText = (copy) => {
  const status = BOOK_COPY_STATUSES[copy.availabilityStatus] || BOOK_COPY_STATUSES.unavailable
  if (copy.availabilityStatus === 'available') {
    return `מצב העותק: ${BOOK_COPY_CONDITIONS[copy.condition] || 'לא צוין'} · ${status}`
  }
  return status
}

const CopyList = ({ copies }) => (
  <section className="book-details-copies" aria-labelledby="copies-title">
    <div className="book-details-copies__heading">
      <h2 id="copies-title">עותקים בקהילה ({copies.length})</h2>
      {copies.length > 0 && (
        <span>מותר להשאיל עד 2 ספרים במקביל</span>
      )}
    </div>

    {copies.length === 0 ? (
      <article className="copy-card copy-card--unavailable">
        <div className="copy-card__summary">
          <strong>לא נוספו עותקים לספר זה עדיין</strong>
          <p>ניתן לחזור לקטלוג ולהתעדכן כשספרים נוספים יתווספו.</p>
        </div>
      </article>
    ) : copies.map((copy) => {
      const isAvailable = copy.availabilityStatus === 'available'
      return (
        <article
          className={`copy-card ${isAvailable ? 'copy-card--available' : 'copy-card--borrowed'}`}
          key={copy._id}
        >
          <div className="copy-card__summary">
            <div className="copy-card__lender">
              <strong>משאיל: {copy.OwnerId?.fullName || 'לא ידוע'}</strong>
              {copy.OwnerId?.rating != null ? (
                <span>★ {copy.OwnerId.rating} אמינות
                  {copy.OwnerId.completedLoansCount != null
                    ? ` (${copy.OwnerId.completedLoansCount} השאלות)`
                    : ''}
                </span>
              ) : (
                <span>אין דירוג אמינות</span>
              )}
            </div>
            <p>
              {formatAddress(copy.OwnerId)}
              {' • '}
              {getCopyStatusText(copy)}
            </p>
          </div>
          {isAvailable ? (
            <button type="button" className="copy-card__action">בקשת השאלה</button>
          ) : (
            <button type="button" className="copy-card__notify">
              <svg viewBox="0 0 24 24" aria-hidden="true">
                <path d="M18 8a6 6 0 0 0-12 0c0 7-3 7-3 9h18c0-2-3-2-3-9zm-8 11h4" />
              </svg>
              עדכנו אותי כשהספר מתפנה
            </button>
          )}
        </article>
      )
    })}

    {copies.length > 0 && (
      <aside className="copy-card__notice">
        <svg viewBox="0 0 24 24" aria-hidden="true">
          <circle cx="12" cy="12" r="9" />
          <path d="M12 11v6M12 7.5v.5" />
        </svg>
        <p>
          לאחר אישור המשאיל הספר ממתין לאיסוף במשך 48 שעות.
          תקופת ההשאלה היא שבועיים, עם תזכורת אוטומטית יומיים לפני מועד ההחזרה.
          איחור בהחזרה חוסם השאלות חדשות עד להחזרת הספר.
        </p>
      </aside>
    )}
  </section>
)

export default CopyList
