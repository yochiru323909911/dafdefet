import { useEffect, useState } from 'react';
import { BOOK_COPY_CONDITIONS } from '../../../utils/constants.js';
import BookImageUpload from './BookImageUpload.jsx';

const initialValues = {
  title: '',
  author: '',
  imageFile: null,
  imageUrl: '',
  description: '',
  category: '',
  genre: '',
  condition: 'good',
};

function normalizeName(value) {
  return String(value || '').trim().toLowerCase();
}

function findMatchingOptionId(googleCategories = [], options = []) {
  const names = googleCategories.flatMap((category) =>
    String(category)
      .split('/')
      .map((part) => normalizeName(part)),
  );

  const matchingOption = options.find((option) =>
    names.includes(normalizeName(option.name)),
  );

  return matchingOption?._id || '';
}

export default function AddBookForm({
  onSubmit,
  loading,
  categories = [],
  genres = [],
  initialBook,
  suggestedBook,
}) {
  const [values, setValues] = useState(initialValues);

  useEffect(() => {
    if (initialBook) {
      setValues((current) => ({
        ...current,
        title: initialBook.title || '',
        author: initialBook.author || '',
        category: initialBook.category?._id || initialBook.category || '',
        genre: initialBook.genre?._id || initialBook.genre || '',
        imageFile: null,
        imageUrl: initialBook.imageUrl || '',
        description: initialBook.description || '',
      }));

      return;
    }

    if (suggestedBook) {
      setValues((current) => ({
        ...current,
        title: suggestedBook.title || '',
        author: suggestedBook.author || '',
        category: findMatchingOptionId(
          suggestedBook.categories,
          categories,
        ),
        genre: findMatchingOptionId(
          suggestedBook.categories,
          genres,
        ),
        imageFile: null,
        imageUrl: suggestedBook.imageUrl || '',
        description: suggestedBook.description || '',
      }));

      return;
    }

    setValues(initialValues);
  }, [initialBook, suggestedBook, categories, genres]);

  const update = (event) => {
    const { name, value } = event.target;

    setValues((current) => ({
      ...current,
      [name]: value,
    }));
  };

  const updateImageFile = (imageFile) => {
    setValues((current) => ({
      ...current,
      imageFile,
    }));
  };

  const submit = (event) => {
    event.preventDefault();
    onSubmit(values);
  };

  return (
    <form className="add-book-form" onSubmit={submit}>
      {initialBook ? (
        <div className="copy-only-fields">
          <label>
            מצב העותק
            <select
              name="condition"
              value={values.condition}
              onChange={update}
            >
              {Object.entries(BOOK_COPY_CONDITIONS).map(([value, label]) => (
                <option key={value} value={value}>
                  {label}
                </option>
              ))}
            </select>
          </label>

          <button type="submit" disabled={loading}>
            {loading ? 'יוצר עותק...' : 'הוסף עותק'}
          </button>
        </div>
      ) : (
        <>
          {suggestedBook && (
            <p className="add-book-alert add-book-alert--info">
              הפרטים נמצאו ב-Google Books. מומלץ לבדוק אותם לפני ההוספה.
            </p>
          )}

          <label>
            שם הספר *
            <input
              name="title"
              value={values.title}
              onChange={update}
              required
            />
          </label>

          <label>
            מחבר
            <input
              name="author"
              value={values.author}
              onChange={update}
            />
          </label>

          {values.imageUrl && !values.imageFile && (
            <div className="suggested-book-image">
              <p>תמונת כריכה שנמצאה:</p>
              <img
                src={values.imageUrl}
                alt={`כריכת הספר ${values.title}`}
              />
            </div>
          )}

          <BookImageUpload
            file={values.imageFile}
            onFileChange={updateImageFile}
          />

          <div className="add-book-form__row">
            <label>
              קטגוריה
              <select
                name="category"
                value={values.category}
                onChange={update}
                required
              >
                <option value="">בחר קטגוריה</option>

                {categories.map((option) => (
                  <option key={option._id} value={option._id}>
                    {option.name}
                  </option>
                ))}
              </select>
            </label>

            <label>
              ז'אנר
              <select
                name="genre"
                value={values.genre}
                onChange={update}
                required
              >
                <option value="">בחר ז'אנר</option>

                {genres.map((option) => (
                  <option key={option._id} value={option._id}>
                    {option.name}
                  </option>
                ))}
              </select>
            </label>
          </div>

          <label>
            תיאור הספר
            <textarea
              name="description"
              value={values.description}
              onChange={update}
              rows={4}
              placeholder="תיאור קצר של הספר..."
            />
          </label>

          <label>
            מצב העותק
            <select
              name="condition"
              value={values.condition}
              onChange={update}
            >
              {Object.entries(BOOK_COPY_CONDITIONS).map(([value, label]) => (
                <option key={value} value={value}>
                  {label}
                </option>
              ))}
            </select>
          </label>

          <button type="submit" disabled={loading}>
            {loading ? 'יוצר עותק...' : 'הוסף ספר'}
          </button>
        </>
      )}
    </form>
  );
}