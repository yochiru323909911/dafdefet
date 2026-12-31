import { useRef, useState } from 'react'
import { useNavigate } from 'react-router'
import { getAssetUrl } from '../../../services/api'
import { BOOK_COPY_STATUSES } from '../../../utils/constants.js'
import './BookCard.css'

const formatStatusCount = (status, count) => {
    if (count === 1) {
        return BOOK_COPY_STATUSES[status] || BOOK_COPY_STATUSES.unavailable
    }

    const pluralLabels = {
        available: 'זמינים',
        awaiting_pickup: 'ממתינים לאיסוף',
        borrowed: 'מושאלים',
        unavailable: 'לא זמינים',
    }
    return `${count} ${pluralLabels[status] || BOOK_COPY_STATUSES.unavailable}`
}

const formatCopyStatusCount = (status, count) => {
    if (status === 'available' && count === 1) {
        return 'עותק זמין'
    }
    if (status === 'available') {
        return `${count} עותקים זמינים`
    }
    return `${count} ${formatStatusCount(status, count)}`
}

const getCopySummaryLabel = (copySummary) => {
    const totalCopies = copySummary.totalCopies || 0
    const statusCounts = copySummary.statusCounts || {}
    const availableCopies = statusCounts.available || 0

    if (totalCopies === 0) {
        return BOOK_COPY_STATUSES.unavailable
    }

    if (availableCopies > 0) {
        const availableLabel = formatCopyStatusCount('available', availableCopies)
        return availableCopies === totalCopies
            ? availableLabel
            : `${availableLabel} מתוך ${totalCopies} עותקים`
    }

    const unavailableStatuses = Object.entries(statusCounts)
        .filter(([status, count]) => status !== 'available' && count > 0)
    if (unavailableStatuses.length === 1) {
        const [status] = unavailableStatuses[0]
        const label = BOOK_COPY_STATUSES[status] || BOOK_COPY_STATUSES.unavailable
        return totalCopies === 1 ? label : `${label} (${totalCopies} עותקים)`
    }

    return unavailableStatuses
        .map(([status, count]) => formatCopyStatusCount(status, count))
        .join(' · ')
}

const StarRating = ({ rating = 0, count = null }) => {
    const value = Number(rating) || 0
    const roundedRating = Math.round(value)

    return (
        <div
            className="book-rating"
            aria-label={`דירוג ${value.toFixed(1)} מתוך 5`}
        >
            <span className="book-rating__stars" aria-hidden="true">
                {[1, 2, 3, 4, 5].map((star) => (
                    <span
                        key={star}
                        className={star <= roundedRating ? 'book-rating__star--filled' : ''}
                    >
                        ★
                    </span>
                ))}
            </span>

            {value > 0 ? (
                <>
                    <span className="book-rating__value">
                        {value.toFixed(1)}
                    </span>
                    {count !== null && (
                        <span className="book-rating__count">
                            ({count})
                        </span>
                    )}
                </>
            ) : (
                <span className="book-rating__empty">
                    אין דירוג עדיין
                </span>
            )}
        </div>
    )
}

const BookCard = ({
    book,
    onSelect,
    compact = false,
    readOnly = false,
    copyCondition = '',
    statusView = false,
}) => {
    const navigate = useNavigate()
    const locationsDialog = useRef(null)
    const [failedCoverUrl, setFailedCoverUrl] = useState('')
    const genre = book.genre?.name || book.genreName || 'ז׳אנר לא ידוע'
    const category = book.category?.name
    const cover = getAssetUrl(book.coverUrl || book.imageUrl || book.cover)
    const copySummary = book.copySummary
    const statusCounts = copySummary?.statusCounts || {}
    const availableCopies = statusCounts.available || 0
    const isAvailable = copySummary
        ? availableCopies > 0
        : (book.availabilityStatus || book.status || 'available') === 'available'
    const fallbackStatus = book.availabilityStatus || book.status || 'available'
    const baseStatusLabel = copySummary
        ? getCopySummaryLabel(copySummary)
        : BOOK_COPY_STATUSES[fallbackStatus] || BOOK_COPY_STATUSES.unavailable
    const statusLabel = copyCondition
        ? `${baseStatusLabel} · ${copyCondition}`
        : baseStatusLabel
    const statusVariant = isAvailable
        ? 'available'
        : copySummary
            ? statusCounts.borrowed
                ? 'borrowed'
                : statusCounts.awaiting_pickup
                    ? 'waiting'
                    : 'unavailable'
            : fallbackStatus === 'awaiting_pickup'
                ? 'waiting'
                : fallbackStatus === 'borrowed'
                    ? 'borrowed'
                    : fallbackStatus === 'unavailable'
                        ? 'unavailable'
                        : 'available'
    const locations = copySummary?.locations || []
    const visibleLocations = locations.slice(0, 1)
    const additionalLocations = locations.length - visibleLocations.length

    const formatLocation = (location) => {
        const address = location.address
        const streetAddress = [
            address?.street,
            address?.houseNumber,
        ].filter(Boolean).join(' ')
        const fullAddress = [location.city, streetAddress]
            .filter(Boolean)
            .join(', ')
        return fullAddress || 'מיקום לא צוין'
    }

    const getLocationAvailability = (location) => {
        const counts = location.statusCounts || {}
        const statusLabels = Object.entries(counts)
            .filter(([, statusCount]) => statusCount > 0)
            .map(([status, statusCount]) => {
                return formatStatusCount(status, statusCount)
            })
        return statusLabels.join(' · ') || BOOK_COPY_STATUSES.unavailable
    }

    const getLocationVariant = (location) => {
        const counts = location.statusCounts || {}
        if (counts.available) return 'available'
        if (counts.borrowed) return 'borrowed'
        if (counts.awaiting_pickup) return 'waiting'
        return 'unavailable'
    }

    const openBook = () => {
        if (readOnly) return
        if (onSelect) {
            onSelect(book)
            return
        }
        navigate(`/books-catalog/${book._id}`)
    }

    return (
        <article className={`book-card${compact ? ' book-card--compact' : ''}`}>
            <button
                type="button"
                disabled={readOnly && !onSelect}
                className="book-card__button"
                onClick={readOnly && onSelect ? () => onSelect(book) : openBook}
            >
                <div className="book-card__cover" aria-hidden="true">
                    {cover && failedCoverUrl !== cover ? (
                        <img
                            src={cover}
                            alt=""
                            onError={() => setFailedCoverUrl(cover)}
                        />
                    ) : (
                        <span>{book.title?.slice(0, 1) || 'ס׳'}</span>
                    )}
                </div>

                <div className="book-card__content">
                    <div className="book-card__top">
                        <span className="book-card__genre">{genre}</span>
                        {!copyCondition && statusView && (
                            <span className={`book-status book-status--${statusVariant}`}>
                                {statusLabel}
                            </span>
                        )}
                    </div>
                    <h2>{book.title}</h2>
                    {book.author && <p className="book-card__author">{book.author}</p>}
                    {category && <p className="book-card__category">{category}</p>}
                    <StarRating
                        rating={book.rating}
                        count={book.ratingCount}
                    />
                    {copyCondition && (
                        <span className={`book-status book-status--${statusVariant} book-card__copy-status`}>
                            {statusLabel}
                        </span>
                    )}
                </div>
            </button>
            {visibleLocations.length > 0 && (
                <div className="book-card__locations" aria-label="מיקום וזמינות">
                    {visibleLocations.map((location, index) => (
                        <span
                            className="book-card__location-chip"
                            key={`${formatLocation(location)}-${index}`}
                            title={`${formatLocation(location)} — ${getLocationAvailability(location)}`}
                            aria-label={`${formatLocation(location)} — ${getLocationAvailability(location)}`}
                        >
                            <span className={`book-card__location-dot book-card__location-dot--${getLocationVariant(location)}`} aria-hidden="true" />
                            <span className="book-card__location-address">{formatLocation(location)}</span>
                        </span>
                    ))}
                    {additionalLocations > 0 && (
                        <button
                            type="button"
                            className="book-card__locations-trigger"
                            onClick={() => locationsDialog.current?.showModal()}
                            aria-haspopup="dialog"
                            aria-label={`פתיחת כל מיקומי האיסוף של ${book.title}`}
                        >
                            +{additionalLocations} {additionalLocations === 1 ? 'מיקום' : 'מיקומים'} <span aria-hidden="true"/>
                        </button>
                    )}
                </div>
            )}
            {additionalLocations > 0 && (
                <dialog
                    className="book-locations-dialog"
                    ref={locationsDialog}
                    aria-labelledby={`book-locations-title-${book._id}`}
                >
                    <div className="book-locations-dialog__header">
                        <h2 id={`book-locations-title-${book._id}`}>מיקומים ומשאילים — {book.title}</h2>
                        <button
                            type="button"
                            className="book-locations-dialog__close"
                            onClick={() => locationsDialog.current?.close()}
                            aria-label="סגירת חלונית המיקומים"
                        >
                            ×
                        </button>
                    </div>
                    <div className="book-locations-dialog__list">
                        {locations.map((location, index) => (
                            <div className="book-locations-dialog__location" key={`${formatLocation(location)}-dialog-${index}`}>
                                <div className="book-locations-dialog__location-heading">
                                    <span className="book-card__location-icon" aria-hidden="true">⌖</span>
                                    <strong>{formatLocation(location)}</strong>
                                    <span className={`book-card__location-status book-status book-status--${getLocationVariant(location)}`}>
                                        {getLocationAvailability(location)}
                                    </span>
                                </div>
                                {location.lenders?.length > 0 && (
                                    <ul className="book-locations-dialog__lenders">
                                        {location.lenders.map((lender, lenderIndex) => (
                                            <li key={`${lender.fullName}-${lenderIndex}`}>
                                                <div className="book-locations-dialog__lender">
                                                    <span>{lender.fullName}</span>

                                                    {lender.copyCount > 1 && (
                                                        <span> · {lender.copyCount} עותקים</span>
                                                    )}

                                                    <StarRating rating={lender.lenderRating} />
                                                </div>
                                            </li>
                                        ))}
                                    </ul>
                                )}
                            </div>
                        ))}
                    </div>
                </dialog>
            )}
        </article>
    )
}

export default BookCard