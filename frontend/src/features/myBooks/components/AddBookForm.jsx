import { useEffect, useState } from 'react';
import { BOOK_COPY_CONDITIONS } from '../../../utils/constants.js';
import BookImageUpload from './BookImageUpload.jsx';

const initialValues = {
  title: '',
  author: '',
  imageFile: null,
  category: '',
  genre: '',
  condition: 'good',
};

export default function AddBookForm({
  onSubmit,
  loading,
  categories = [],
  genres = [],
  initialBook,
}) {
  const [values, setValues] = useState(initialValues);

  useEffect(() => {
    if (!initialBook) {
      return;
    }

    setValues((current) => ({
      ...current,
      title: initialBook.title || '',
      author: initialBook.author || '',
      category: initialBook.category?._id || initialBook.category || '',
      genre: initialBook.genre?._id || initialBook.genre || '',
    }));
  }, [initialBook]);

  const update = (event) => {
    const { name, value } = event.target;
    setValues((current) => ({ ...current, [name]: value }));
  };

  const updateImageFile = (imageFile) => {
    setValues((current) => ({ ...current, imageFile }));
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
            <select name="condition" value={values.condition} onChange={update}>
              {Object.entries(BOOK_COPY_CONDITIONS).map(([value, label]) => (
                <option key={value} value={value}>{label}</option>
              ))}
            </select>
          </label>
          <button type="submit" disabled={loading}>
            {loading ? 'יוצר עותק...' : 'הוסף עותק'}
          </button>
        </div>
      ) : (
        <>
      <label>
        שם הספר *
        <input name="title" value={values.title} onChange={update} required />
      </label>

      <label>
        מחבר
        <input name="author" value={values.author} onChange={update} />
      </label>

      <BookImageUpload file={values.imageFile} onFileChange={updateImageFile} />

      <div className="add-book-form__row">
        <label>
          קטגוריה
          <select name="category" value={values.category} onChange={update} required>
            <option value="">בחר קטגוריה</option>
            {categories.map((option) => (
              <option key={option._id} value={option._id}>{option.name}</option>
            ))}
          </select>
        </label>
        <label>
          ז'אנר
          <select name="genre" value={values.genre} onChange={update} required>
            <option value="">בחר ז'אנר</option>
            {genres.map((option) => (
              <option key={option._id} value={option._id}>{option.name}</option>
            ))}
          </select>
        </label>
      </div>

      <label>
        מצב העותק
        <select name="condition" value={values.condition} onChange={update}>
          {Object.entries(BOOK_COPY_CONDITIONS).map(([value, label]) => (
            <option key={value} value={value}>{label}</option>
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
