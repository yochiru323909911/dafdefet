
import { useState, useEffect } from "react"
import { Link } from "react-router"
import { deleteBookCopy, getMyBooks } from "../myBooks.api"
import { BOOK_COPY_CONDITIONS } from "../../../utils/constants"
import BookCard from "../../catalog/components/BookCard.jsx"
import AppDialog from "../../../components/common/AppDialog.jsx"
import "../../catalog/components/BookCard.css"
import "./MyBooksPage.css"

const MyBooksPage = () => {
  const [myBooks, setMyBooks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [deletingCopyId, setDeletingCopyId] = useState("");
  const [selectedCopy, setSelectedCopy] = useState(null);

  const [dialog, setDialog] = useState({
    isOpen: false,
    type: "info",
    title: "",
    message: "",
    onConfirm: null,
  });

  const closeDialog = () => {
    setDialog((prev) => ({
      ...prev,
      isOpen: false,
      onConfirm: null,
    }));
  };

  const handleDeleteCopy = (copy) => {
    const bookTitle = copy.book?.title || copy.bookId?.title || "הספר";

    setSelectedCopy(copy);

    setDialog({
      isOpen: true,
      type: "confirm",
      title: "מחיקת עותק",
      message: `האם למחוק את העותק של "${bookTitle}"? הספר עצמו יישאר בקטלוג.`,
      confirmText: "כן, מחק",
      cancelText: "ביטול",
      onConfirm: () => confirmDeleteCopy(copy),
    });
  };

  const confirmDeleteCopy = async (copy) => {
    closeDialog();
    setDeletingCopyId(copy._id);

    try {
      await deleteBookCopy(copy._id);

      setMyBooks((current) =>
        current.filter((item) => item._id !== copy._id)
      );

      setDialog({
        isOpen: true,
        type: "success",
        title: "העותק נמחק בהצלחה",
        message: "העותק הוסר מהספרייה שלך.",
      });

    } catch (requestError) {
      setDialog({
        isOpen: true,
        type: "error",
        title: "מחיקת העותק נכשלה",
        message: requestError.message || "מחיקת העותק נכשלה.",
      });
    } finally {
      setDeletingCopyId("");
      setSelectedCopy(null);
    }
  };

  useEffect(() => {
    let isCurrent = true;

    getMyBooks()
      .then((data) => {
        if (isCurrent) {
          setMyBooks(data);
        }
      })
      .catch((requestError) => {
        if (isCurrent) {
          setDialog({
            isOpen: true,
            type: "error",
            title: "טעינת הספרים נכשלה",
            message: requestError.message || "טעינת הספרים נכשלה.",
          });
        }

        console.error("Error fetching my books:", requestError);
      })
      .finally(() => {
        if (isCurrent) setLoading(false);
      });

    return () => {
      isCurrent = false;
    };
  }, []);

  return (
    <main className="my-books-page" dir="rtl">
      <div className="my-books-page__container">
        <header className="my-books-header">
          <div>
            <p className="my-books-header__eyebrow">הספרייה שלי</p>
            <h1>הספרים שלי</h1>
          </div>

          <Link className="my-books-header__add" to="/AddBook">
            <span aria-hidden="true">+</span>
            הוספת ספר
          </Link>
        </header>

        {loading ? (
          <div className="my-books-state" aria-live="polite">
            טוען את הספרים שלך...
          </div>
        ) : myBooks.length === 0 ? (
          <div className="my-books-state">
            <strong>עדיין לא הוספת ספרים</strong>
            <span>הוסיפו את הספר הראשון לספרייה האישית שלכם.</span>
            <Link className="my-books-state__link" to="/AddBook">
              הוספת ספר
            </Link>
          </div>
        ) : (
          <>
            <div className="my-books-summary">
              <span>עותקים בספרייה</span>
              <strong>{myBooks.length}</strong>
            </div>

            <section
              className="my-books-grid"
              aria-label="הספרים בספרייה שלי"
            >
              {myBooks.map((copy) => {
                const book = copy.book || copy.bookId;
                const status = copy.availabilityStatus || "unavailable";

                return (
                  <div className="my-books-entry" key={copy._id}>
                    <BookCard
                      compact
                      copyCondition={
                        BOOK_COPY_CONDITIONS[copy.condition] || "מצב לא צוין"
                      }
                      book={{
                        ...book,
                        availabilityStatus: status,
                        copySummary: {
                          totalCopies: 1,
                          statusCounts: { [status]: 1 },
                          locations: [],
                        },
                      }}
                      statusView={true}
                    />

                    <button
                      className="my-books-entry__delete"
                      type="button"
                      disabled={deletingCopyId === copy._id}
                      onClick={() => handleDeleteCopy(copy)}
                      aria-label={`מחיקת העותק של ${book?.title || "הספר"}`}
                      title="מחיקת עותק"
                    >
                      {deletingCopyId === copy._id ? (
                        <span
                          className="my-books-entry__delete-loading"
                          aria-hidden="true"
                        >
                          …
                        </span>
                      ) : (
                        <svg viewBox="0 0 24 24" aria-hidden="true">
                          <path d="M4 7h16M10 11v6m4-6v6M5 7l1 14h12l1-14M9 7V4h6v3" />
                        </svg>
                      )}
                    </button>
                  </div>
                );
              })}
            </section>
          </>
        )}
      </div>

      <AppDialog
        isOpen={dialog.isOpen}
        type={dialog.type}
        title={dialog.title}
        message={dialog.message}
        confirmText={dialog.confirmText || "אישור"}
        cancelText={dialog.cancelText || "ביטול"}
        showCancel={dialog.type === "confirm"}
        onConfirm={dialog.onConfirm || closeDialog}
        onCancel={closeDialog}
      />
    </main>
  );
};

export default MyBooksPage;