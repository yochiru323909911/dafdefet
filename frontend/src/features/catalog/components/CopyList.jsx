
import { useEffect, useState } from 'react'
import { Link, useNavigate } from 'react-router'
import useAuth from '../../../hooks/useAuth.js'
import {
  addToWaitList,
  createLoanRequest,
  getMyLoanRequests,
  getMyWaitList,
} from '../catalog.api.js'
import { getBorrowedLoans } from '../../loans/loans.api.js'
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

const CopyList = ({ copies }) => {
  const { isAuthenticated, user } = useAuth()
  const navigate = useNavigate()

  const [busyCopyId, setBusyCopyId] = useState(null)
  const [feedback, setFeedback] = useState({})
  const [requestStatusByCopy, setRequestStatusByCopy] = useState({})
  const [waitListByCopy, setWaitListByCopy] = useState({})
  const [loanStatusByCopy, setLoanStatusByCopy] = useState({})

  useEffect(() => {
    if (!isAuthenticated) {
      setRequestStatusByCopy({})
      setWaitListByCopy({})
      setLoanStatusByCopy({})
      return
    }

    const loadCopyStates = async () => {
      try {
        const [requests, waitList, borrowedLoans] = await Promise.all([
          getMyLoanRequests(),
          getMyWaitList(),
          getBorrowedLoans(),
        ])

        const nextRequestStates = {}

        requests.forEach((request) => {
          const copyId = typeof request.bookCopyId === 'object'
            ? request.bookCopyId?._id
            : request.bookCopyId

          if (!copyId) return

          if (request.status === 'Pending') {
            nextRequestStates[String(copyId)] = 'Pending'
          }
        })

        const nextWaitListStates = {}

        waitList.forEach((entry) => {
          const copyId = typeof entry.bookCopyId === 'object'
            ? entry.bookCopyId?._id
            : entry.bookCopyId

          if (copyId && entry.status === 'waiting') {
            nextWaitListStates[String(copyId)] = 'waiting'
          }
        })

        const nextLoanStates = {}

        borrowedLoans.forEach((loan) => {
          const copyId = typeof loan.bookCopyId === 'object'
            ? loan.bookCopyId?._id
            : loan.bookCopyId

          if (!copyId) return

          if (['AwaitingPickup', 'Active'].includes(loan.status)) {
            nextLoanStates[String(copyId)] = loan.status
          }
        })

        setRequestStatusByCopy(nextRequestStates)
        setWaitListByCopy(nextWaitListStates)
        setLoanStatusByCopy(nextLoanStates)

      } catch (error) {
        console.error('Error loading copy states:', error)
      }
    }

    loadCopyStates()
  }, [isAuthenticated])

  const handleAction = async (copy, action) => {
    if (!isAuthenticated) {
      navigate('/login')
      return
    }

    setBusyCopyId(copy._id)
    setFeedback((current) => ({ ...current, [copy._id]: '' }))

    try {
      if (action === 'request') {
        await createLoanRequest(copy._id)

        setRequestStatusByCopy((current) => ({
          ...current,
          [String(copy._id)]: 'Pending',
        }))

        setFeedback((current) => ({
          ...current,
          [copy._id]: 'בקשת ההשאלה נשלחה למשאיל.',
        }))
      } else {
        await addToWaitList(copy._id)

        setWaitListByCopy((current) => ({
          ...current,
          [String(copy._id)]: 'waiting',
        }))

        setFeedback((current) => ({
          ...current,
          [copy._id]: 'נרשמת להתראה כשהספר יתפנה.',
        }))
      }
    } catch (error) {
      setFeedback((current) => ({
        ...current,
        [copy._id]: error.message || 'הפעולה נכשלה. נסו שוב.',
      }))
    } finally {
      setBusyCopyId(null)
    }
  }

  return (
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

        const ownerId = typeof copy.OwnerId === 'object'
          ? copy.OwnerId?._id
          : copy.OwnerId

        const isOwner = Boolean(
          user?._id &&
          ownerId &&
          String(user._id) === String(ownerId)
        )

        const isBusy = busyCopyId === copy._id
        const copyId = String(copy._id)

        const requestStatus = requestStatusByCopy[copyId]
        const isWaiting = Boolean(waitListByCopy[copyId])

        const loanStatus = loanStatusByCopy[copyId]

        const isAwaitingPickup = loanStatus === 'AwaitingPickup'
        const isActiveLoan = loanStatus === 'Active'

        const isRequestActive = requestStatus === 'Pending'

        const requestButtonText = isRequestActive
          ? 'ממתין לאישור'
          : 'בקשת השאלה'

        let actionButton

        if (isOwner) {
          actionButton = (
            <button
              type="button"
              className="copy-card__action"
              disabled
            >
              העותק שלך
            </button>
          )
        } else if (isAwaitingPickup) {
          actionButton = (
            <button
              type="button"
              className="copy-card__notify"
              disabled
            >
              ממתין לאיסוף שלך
            </button>
          )
        } else if (isActiveLoan) {
          actionButton = (
            <button
              type="button"
              className="copy-card__action"
              disabled
            >
              הספר אצלך
            </button>
          )
        } else if (isAvailable) {
          actionButton = (
            <button
              type="button"
              className="copy-card__action"
              disabled={isBusy || isRequestActive}
              onClick={() => handleAction(copy, 'request')}
            >
              {isBusy ? 'שולח...' : requestButtonText}
            </button>
          )
        } else {
          actionButton = (
            <button
              type="button"
              className="copy-card__notify"
              disabled={isBusy || isWaiting}
              onClick={() => handleAction(copy, 'notify')}
            >
              <svg viewBox="0 0 24 24" aria-hidden="true">
                <path d="M18 8a6 6 0 0 0-12 0c0 7-3 7-3 9h18c0-2-3-2-3-9zm-8 11h4" />
              </svg>

              {isBusy
                ? 'נרשם...'
                : isWaiting
                  ? 'ממתין להתפנות הספר'
                  : 'עדכנו אותי כשהספר מתפנה'}
            </button>
          )
        }

        return (
          <article
            className={`copy-card ${isAvailable ? 'copy-card--available' : 'copy-card--borrowed'}`}
            key={copy._id}
          >
            <div className="copy-card__summary">
              <div className="copy-card__lender">
                <strong>
                  משאיל:{' '}
                  {ownerId ? (
                    <Link
                      to={`/users/${ownerId}`}
                      className="loan-user-link"
                    >
                      {copy.OwnerId?.fullName || 'צפייה בפרופיל'}
                    </Link>
                  ) : (
                    'לא ידוע'
                  )}
                </strong>

                {copy.OwnerId?.lenderRating > 0 ? (
                  <span>
                    ★ {Number(copy.OwnerId.lenderRating).toLocaleString('en-US', {
                      maximumFractionDigits: 2,
                    })} דירוג כמשאיל
                    {copy.OwnerId.completedLoansCount != null
                      ? ` (${copy.OwnerId.completedLoansCount} השאלות שהושלמו)`
                      : ''}
                  </span>
                ) : (
                  <span>עדיין אין דירוג כמשאיל</span>
                )}
              </div>

              <p>
                {formatAddress(copy.OwnerId)}
                {' • '}
                {getCopyStatusText(copy)}
              </p>

              {feedback[copy._id] && (
                <p className="copy-card__feedback" role="status">
                  {feedback[copy._id]}
                </p>
              )}
            </div>

            {actionButton}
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
}

export default CopyList
