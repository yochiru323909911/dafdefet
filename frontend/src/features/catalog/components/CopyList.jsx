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
                <li key={copy._id}>סטטוס: {BOOK_COPY_STATUSES[copy.availabilityStatus]}, מצב: {BOOK_COPY_CONDITIONS[copy.condition]}, משאיל: {copy.OwnerId || 'לא ידוע'}</li>
            ))}
        </ul>
        </div>
    )
}

export default CopyList