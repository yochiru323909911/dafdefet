import { useEffect, useState } from 'react';
import { getBookCopies } from '../catalog.api.js';
import { BOOK_COPY_STATUSES, BOOK_COPY_CONDITIONS } from '../../../utils/constants.js';

const CopyList = ({ bookId }) => {

    const [copies, setCopies] = useState([]);

    useEffect(() => {
        const fetchCopies = async () => {
            try {
                const data = await getBookCopies(bookId);
                setCopies(data);
            } catch (error) {
                console.error('Error fetching book copies:', error);
                setCopies([]);
            }
        };
        fetchCopies();
    }, [bookId]);

    return (
        <div>
        <h2>עותקים להשאלה:</h2>
        <ul>
            {copies.map((copy) => (
                <li key={copy._id}>
                    <p>
                        סטטוס: {BOOK_COPY_STATUSES[copy.availabilityStatus]}, מצב: {BOOK_COPY_CONDITIONS[copy.condition]}
                    </p>
                    <p>משאיל: {copy.OwnerId?.fullName || 'לא ידוע'}</p>
                    {copy.OwnerId && (
                        <>
                            <p>
                                דירוג המשאיל: {copy.OwnerId.rating == null ? 'אין דירוג עדיין' : `${copy.OwnerId.rating}/5`}
                            </p>
                            <p>השאלות שהושלמו: {copy.OwnerId.completedLoansCount ?? 0}</p>
                            {copy.OwnerId.address && (
                                <>
                                    <p>
                                        כתובת איסוף: {[
                                            `${copy.OwnerId.address.street} ${copy.OwnerId.address.houseNumber}, ${copy.OwnerId.city}`,
                                            copy.OwnerId.address.apartment && `דירה ${copy.OwnerId.address.apartment}`,
                                            copy.OwnerId.address.floor && `קומה ${copy.OwnerId.address.floor}`,
                                            copy.OwnerId.address.entrance && `כניסה ${copy.OwnerId.address.entrance}`,
                                        ].filter(Boolean).join(', ')}
                                    </p>
                                    {copy.OwnerId.address.notes && (
                                        <p>הערות: {copy.OwnerId.address.notes}</p>
                                    )}
                                </>
                            )}
                        </>
                    )}
                </li>
            ))}
        </ul>
        </div>
    )
}

export default CopyList