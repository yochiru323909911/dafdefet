
import { useState } from 'react';
import { Link } from 'react-router';
import AppDialog from '../../../components/common/AppDialog.jsx';
import './loan.css';

function LoanCard({ loan, type, pickup, returnBook }) {
    const status =
        loan.status === "AwaitingPickup" ? "ממתין לאיסוף" :
        loan.status === "Active" ? "מושאל כעת" :
        loan.status === "Returned" ? "הוחזר" :
        loan.status === "Canceled" ? "בוטל" : "פג תוקף";

    const [busy, setBusy] = useState(false);

    const [dialog, setDialog] = useState({
        isOpen: false,
        type: 'info',
        title: '',
        message: '',
        confirmText: 'אישור',
        cancelText: 'ביטול',
        onConfirm: null,
    });

    const closeDialog = () => {
        setDialog((prev) => ({
            ...prev,
            isOpen: false,
            onConfirm: null,
        }));
    };

    // המשתמש שמולו מתבצעת ההשאלה
    const otherUser = type === "borrowed"
        ? loan.lenderId
        : loan.borrowerId;

    const otherUserLabel = type === "borrowed"
        ? "משאיל"
        : "שואל";

    const executeAction = async (action) => {
        closeDialog();
        setBusy(true);

        try {
            if (action === 'pickup') {
                await pickup(loan._id);

                setDialog({
                    isOpen: true,
                    type: 'success',
                    title: 'איסוף הספר אושר!',
                    message: 'איסוף הספר אושר בהצלחה. תקופת ההשאלה החלה.',
                });
            }

            else if (action === 'return') {
                await returnBook(loan._id);

                setDialog({
                    isOpen: true,
                    type: 'success',
                    title: 'החזרת הספר אושרה!',
                    message: 'החזרת הספר אושרה בהצלחה.',
                });
            }

        } catch (error) {
            setDialog({
                isOpen: true,
                type: 'error',
                title: 'הפעולה נכשלה',
                message: error.message || 'אירעה שגיאה בביצוע הפעולה. נסו שוב.',
            });
        } finally {
            setBusy(false);
        }
    };

    const handleAction = (action) => {
        const isPickup = action === 'pickup';

        setDialog({
            isOpen: true,
            type: 'confirm',
            title: isPickup ? 'אישור איסוף הספר' : 'אישור החזרת הספר',
            message: isPickup
                ? 'האם לאשר שהשואל אסף את הספר? לאחר האישור תתחיל תקופת ההשאלה.'
                : 'האם לאשר שהספר הוחזר למשאיל?',
            confirmText: 'כן, אשר',
            cancelText: 'ביטול',
            onConfirm: () => executeAction(action),
        });
    };

    return (
        <>
            <li className="loan-card">
                <div className="loan-card-right">
                  {loan.bookCopyId?.bookId?.imageUrl ? (
    <img
        className="loan-img-book"
        src={loan.bookCopyId.bookId.imageUrl}
        alt={loan.bookCopyId.bookId.title || "תמונת ספר"}
        height={80}
        width={90}
    />
) : (
    <div className="book-image-placeholder loan-img-placeholder">
        {loan.bookCopyId?.bookId?.title?.charAt(0)}
    </div>
)}

                    <div className="loan-book-details">
                        <span className={`loan-status ${loan.status}`}>
                            {status}
                        </span>

                        <p className="title">
                            {loan.bookCopyId?.bookId?.title}
                        </p>

                        <p>
                            {loan.bookCopyId?.bookId?.author} • {otherUserLabel}:

                            {otherUser?._id ? (
                                <Link
                                    to={`/users/${otherUser._id}`}
                                    className="loan-user-link"
                                >
                                    {otherUser.fullName || "צפייה בפרופיל"}
                                </Link>
                            ) : (
                                <span>
                                    {otherUser?.fullName || "לא צוין"}
                                </span>
                            )}
                        </p>

                        {type === "borrowed" && (
                            <>
                                {loan.status === "Active" && (
                                    <p>
                                        החזרה עד{" "}
                                        <span className="loan-date">
                                            {new Date(loan.dueDate).toLocaleDateString('he-IL')}
                                        </span>
                                        {" "}(איחור יחסום השאלות חדשות)
                                    </p>
                                )}

                                {loan.status === "AwaitingPickup" && (
                                    <p>
                                        לאחר האיסוף תתחיל תקופת השאלה של 14 ימים{" "}
                                        <span className="loan-date">
                                            {new Date(loan.pickupDeadline).toLocaleDateString('he-IL')}
                                        </span>
                                        {" "}לאיסוף עד
                                    </p>
                                )}
                            </>
                        )}

                        {loan.status === "Returned" && (
                            <p>
                                <span className="loan-date">
                                    {new Date(loan.returnedAt).toLocaleDateString('he-IL')} הוחזר בתאריך
                                </span>
                            </p>
                        )}
                    </div>
                </div>

                <div>
                    {type === 'lent' && (
                        <>
                            {loan.status === "AwaitingPickup" && (
                                <button
                                    className="loan-action-btn"
                                    disabled={busy}
                                    onClick={() => handleAction('pickup')}
                                >
                                    {busy ? 'מעדכן...' : 'אשר לקיחת הספר'}
                                </button>
                            )}

                            {loan.status === "Active" && (
                                <button
                                    className="loan-action-btn"
                                    disabled={busy}
                                    onClick={() => handleAction('return')}
                                >
                                    {busy ? 'מעדכן...' : 'אשר החזרה'}
                                </button>
                            )}
                        </>
                    )}
                </div>
            </li>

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
        </>
    );
}

export default LoanCard;