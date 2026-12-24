import "../profile.css";

const DeleteAccountDialog = ({
    onConfirm,
    onCancel,
    isDeleting
}) => {
    return (
        <div className="dialog-overlay">

            <div
                className="delete-dialog"
                role="alertdialog"
                aria-modal="true"
                aria-labelledby="delete-dialog-title"
                aria-describedby="delete-dialog-description"
            >

                <h2 id="delete-dialog-title">
                    מחיקת חשבון
                </h2>

                <p id="delete-dialog-description">
                    האם את בטוחה שברצונך למחוק את החשבון?
                    פעולה זו אינה ניתנת לביטול.
                </p>

                <div className="dialog-actions">

                    <button
                        type="button"
                        className="delete-confirm-button"
                        onClick={onConfirm}
                        disabled={isDeleting}
                    >
                        {isDeleting ? "מוחק..." : "כן, למחוק את החשבון"}
                    </button>

                    <button
                        type="button"
                        onClick={onCancel}
                        disabled={isDeleting}
                    >
                        ביטול
                    </button>

                </div>

            </div>

        </div>
    );
};

export default DeleteAccountDialog;
