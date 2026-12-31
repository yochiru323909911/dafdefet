
import "./AppDialog.css";

const DIALOG_TYPES = {
  success: {
    icon: "✓",
    title: "הפעולה הושלמה בהצלחה",
  },
  error: {
    icon: "✕",
    title: "אירעה שגיאה",
  },
  warning: {
    icon: "!",
    title: "שים לב",
  },
  info: {
    icon: "i",
    title: "מידע",
  },
  confirm: {
    icon: "?",
    title: "אישור פעולה",
  },
};

function AppDialog({
  isOpen,
  type = "info",
  title,
  message,
  confirmText = "אישור",
  cancelText = "ביטול",
  onConfirm,
  onCancel,
  showCancel = false,
}) {
  if (!isOpen) return null;

  const config = DIALOG_TYPES[type] || DIALOG_TYPES.info;
  const isConfirmation = type === "confirm" || showCancel;

  return (
    <div className="dialog-overlay">
      <div
        className={`app-dialog app-dialog--${type}`}
        role="dialog"
        aria-modal="true"
        aria-labelledby="dialog-title"
      >
        <div className="app-dialog__icon">
          {config.icon}
        </div>

        <h2 id="dialog-title">
          {title || config.title}
        </h2>

        <p className="app-dialog__message">
          {message}
        </p>

        <div className="app-dialog__actions">
          {isConfirmation && (
            <button
              className="app-dialog__cancel"
              onClick={onCancel}
            >
              {cancelText}
            </button>
          )}

          <button
            className="app-dialog__confirm"
            onClick={onConfirm}
          >
            {confirmText}
          </button>
        </div>
      </div>
    </div>
  );
}

export default AppDialog;
