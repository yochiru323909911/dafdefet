
import { useEffect, useState } from 'react'
import { Link, useNavigate } from 'react-router'
import useAuth from '../../../hooks/useAuth.js'
import AppDialog from '../../../components/common/AppDialog.jsx'
import {
  addToWaitList,
  createLoanRequest,
  getMyLoanRequests,
  getMyWaitList,
  cancelLoanRequest,
  cancelLoan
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
  const [requestStatusByCopy, setRequestStatusByCopy] = useState({})
  const [requestIdByCopy, setRequestIdByCopy] = useState({})
  const [waitListByCopy, setWaitListByCopy] = useState({})
  const [loanStatusByCopy, setLoanStatusByCopy] = useState({})
  const [loanIdByCopy, setLoanIdByCopy] = useState({})
  const [availableOverrideByCopy, setAvailableOverrideByCopy] = useState({})

  const [dialog, setDialog] = useState({
    isOpen: false,
    type: 'info',
    title: '',
    message: '',
    confirmText: 'אישור',
    cancelText: 'ביטול',
    onConfirm: null,
  })

  const closeDialog = () => {
    setDialog((prev) => ({
      ...prev,
      isOpen: false,
      onConfirm: null,
    }))
  }

  const showDialog = ({
    type,
    title,
    message,
    confirmText = 'אישור',
    cancelText = 'ביטול',
    onConfirm = closeDialog,
  }) => {
    setDialog({
      isOpen: true,
      type,
      title,
      message,
      confirmText,
      cancelText,
      onConfirm,
    })
  }

  useEffect(() => {
    if (!isAuthenticated) {
      setRequestStatusByCopy({})
      setRequestIdByCopy({})
      setWaitListByCopy({})
      setLoanStatusByCopy({})
      setLoanIdByCopy({})
      setAvailableOverrideByCopy({})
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
        const nextRequestIds = {}

        requests.forEach((request) => {
          const copyId = typeof request.bookCopyId === 'object'
            ? request.bookCopyId?._id
            : request.bookCopyId

          if (!copyId) return

          if (request.status === 'Pending') {
            const id = String(copyId)

            nextRequestStates[id] = 'Pending'
            nextRequestIds[id] = request._id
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
        const nextLoanIds = {}

        borrowedLoans.forEach((loan) => {
          const copyId = typeof loan.bookCopyId === 'object'
            ? loan.bookCopyId?._id
            : loan.bookCopyId

          if (!copyId) return

          if (['AwaitingPickup', 'Active'].includes(loan.status)) {
            const id = String(copyId)

            nextLoanStates[id] = loan.status
            nextLoanIds[id] = loan._id
          }
        })

        setRequestStatusByCopy(nextRequestStates)
        setRequestIdByCopy(nextRequestIds)
        setWaitListByCopy(nextWaitListStates)
        setLoanStatusByCopy(nextLoanStates)
        setLoanIdByCopy(nextLoanIds)

      } catch (error) {
        console.error('Error loading copy states:', error)
      }
    }

    loadCopyStates()
  }, [isAuthenticated])

  // Execute the requested action
  const executeAction = async (copy, action) => {
    const copyId = String(copy._id)

    closeDialog()
    setBusyCopyId(copyId)

    try {
      if (action === 'request') {
        await createLoanRequest(copy._id)

        setRequestStatusByCopy((current) => ({
          ...current,
          [copyId]: 'Pending',
        }))

        showDialog({
          type: 'success',
          title: 'בקשת ההשאלה נשלחה!',
          message: 'בקשת ההשאלה נשלחה למשאיל. נעדכן אותך כשהבקשה תאושר.',
        })
      }

      else if (action === 'notify') {
        await addToWaitList(copy._id)

        setWaitListByCopy((current) => ({
          ...current,
          [copyId]: 'waiting',
        }))

        showDialog({
          type: 'success',
          title: 'נרשמת לרשימת ההמתנה!',
          message: 'נרשמת בהצלחה להתראה כשהספר יתפנה.',
        })
      }

      else if (action === 'cancelRequest') {
        const requestId = requestIdByCopy[copyId]

        if (!requestId) {
          throw new Error('לא נמצא מזהה בקשת ההשאלה.')
        }

        await cancelLoanRequest(requestId)

        setRequestStatusByCopy((current) => {
          const updated = { ...current }
          delete updated[copyId]
          return updated
        })

        setRequestIdByCopy((current) => {
          const updated = { ...current }
          delete updated[copyId]
          return updated
        })

        showDialog({
          type: 'success',
          title: 'בקשת ההשאלה בוטלה',
          message: 'בקשת ההשאלה בוטלה בהצלחה.',
        })
      }

      else if (action === 'cancelLoan') {
        const loanId = loanIdByCopy[copyId]

        if (!loanId) {
          throw new Error('לא נמצא מזהה ההשאלה.')
        }

        await cancelLoan(loanId)

        setLoanStatusByCopy((current) => {
          const updated = { ...current }
          delete updated[copyId]
          return updated
        })

        setLoanIdByCopy((current) => {
          const updated = { ...current }
          delete updated[copyId]
          return updated
        })

        setRequestStatusByCopy((current) => {
          const updated = { ...current }
          delete updated[copyId]
          return updated
        })

        setRequestIdByCopy((current) => {
          const updated = { ...current }
          delete updated[copyId]
          return updated
        })

        setWaitListByCopy((current) => {
          const updated = { ...current }
          delete updated[copyId]
          return updated
        })

        // Display the copy as available without waiting for a page refresh.
        setAvailableOverrideByCopy((current) => ({
          ...current,
          [copyId]: true,
        }))

        showDialog({
          type: 'success',
          title: 'ההשאלה בוטלה',
          message: 'ההשאלה בוטלה בהצלחה. העותק זמין כעת להשאלה.',
        })
      }

    } catch (error) {
      showDialog({
        type: 'error',
        title: 'הפעולה נכשלה',
        message: error.message || 'הפעולה נכשלה. נסו שוב.',
      })
    } finally {
      setBusyCopyId(null)
    }
  }

  // Handle actions that require confirmation
  const handleAction = (copy, action) => {
    if (!isAuthenticated) {
      navigate('/login')
      return
    }

    if (action === 'cancelRequest') {
      showDialog({
        type: 'confirm',
        title: 'ביטול בקשת השאלה',
        message: 'האם את/ה בטוח/ה שברצונך לבטל את בקשת ההשאלה?',
        confirmText: 'כן, בטל',
        cancelText: 'השאר בקשה',
        onConfirm: () => executeAction(copy, action),
      })

      return
    }

    if (action === 'cancelLoan') {
      showDialog({
        type: 'confirm',
        title: 'ביטול השאלה',
        message: 'האם את/ה בטוח/ה שברצונך לבטל את ההשאלה?',
        confirmText: 'כן, בטל',
        cancelText: 'חזרה',
        onConfirm: () => executeAction(copy, action),
      })

      return
    }

    executeAction(copy, action)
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
        const copyId = String(copy._id)

        const isAvailable = availableOverrideByCopy[copyId]
          ?? (copy.availabilityStatus === 'available')

        const ownerId = typeof copy.OwnerId === 'object'
          ? copy.OwnerId?._id
          : copy.OwnerId

        const isOwner = Boolean(
          user?._id &&
          ownerId &&
          String(user._id) === String(ownerId)
        )

        const isBusy = busyCopyId === copyId

        const requestStatus = requestStatusByCopy[copyId]
        const isWaiting = Boolean(waitListByCopy[copyId])

        const loanStatus = loanStatusByCopy[copyId]

        const isAwaitingPickup = loanStatus === 'AwaitingPickup'
        const isActiveLoan = loanStatus === 'Active'

        const isPendingRequest = requestStatus === 'Pending'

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
        }

        else if (isAwaitingPickup) {
          actionButton = (
            <button
              type="button"
              className="copy-card__notify"
              disabled={isBusy}
              onClick={() => handleAction(copy, 'cancelLoan')}
            >
              {isBusy ? 'מבטל...' : 'ביטול השאלה'}
            </button>
          )
        }

        else if (isActiveLoan) {
          actionButton = (
            <button
              type="button"
              className="copy-card__action"
              disabled
            >
              הספר אצלך
            </button>
          )
        }

        else if (isPendingRequest) {
          actionButton = (
            <button
              type="button"
              className="copy-card__notify"
              disabled={isBusy}
              onClick={() => handleAction(copy, 'cancelRequest')}
            >
              {isBusy ? 'מבטל...' : 'ביטול בקשה'}
            </button>
          )
        }

        else if (isAvailable) {
          actionButton = (
            <button
              type="button"
              className="copy-card__action"
              disabled={isBusy}
              onClick={() => handleAction(copy, 'request')}
            >
              {isBusy ? 'שולח...' : 'בקשת השאלה'}
            </button>
          )
        }

        else {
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
                {getCopyStatusText(
                  availableOverrideByCopy[copyId] === true
                    ? { ...copy, availabilityStatus: 'available' }
                    : copy
                )}
              </p>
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

      <AppDialog
        isOpen={dialog.isOpen}
        type={dialog.type}
        title={dialog.title}
        message={dialog.message}
        confirmText={dialog.confirmText}
        cancelText={dialog.cancelText}
        showCancel={dialog.type === 'confirm'}
        onConfirm={dialog.onConfirm || closeDialog}
        onCancel={closeDialog}
      />
    </section>
  )
}

export default CopyList
