import { useEffect, useRef, useState } from 'react';

const MAX_IMAGE_SIZE = 5 * 1024 * 1024;
const ALLOWED_IMAGE_TYPES = new Set(['image/jpeg', 'image/png', 'image/webp']);

export default function BookImageUpload({ file, onFileChange }) {
  const inputRef = useRef(null);
  const [previewUrl, setPreviewUrl] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    if (!file) {
      setPreviewUrl('');
      return undefined;
    }

    const objectUrl = URL.createObjectURL(file);
    setPreviewUrl(objectUrl);
    return () => URL.revokeObjectURL(objectUrl);
  }, [file]);

  const selectImage = (event) => {
    const selectedFile = event.target.files?.[0] || null;
    if (selectedFile && !ALLOWED_IMAGE_TYPES.has(selectedFile.type)) {
      setError('אפשר להעלות תמונת JPG, PNG או WebP בלבד.');
      onFileChange(null);
      event.target.value = '';
      return;
    }
    if (selectedFile && selectedFile.size > MAX_IMAGE_SIZE) {
      setError('גודל התמונה חייב להיות עד 5MB.');
      onFileChange(null);
      event.target.value = '';
      return;
    }

    setError('');
    onFileChange(selectedFile);
  };

  const removeImage = () => {
    onFileChange(null);
    setError('');
    if (inputRef.current) inputRef.current.value = '';
  };

  return (
    <div className="book-image-upload">
      <label htmlFor="book-cover-image">תמונת כריכה (לא חובה)</label>
      <input
        ref={inputRef}
        id="book-cover-image"
        type="file"
        accept="image/jpeg,image/png,image/webp"
        onChange={selectImage}
      />
      <p className="book-image-upload__hint">JPG, PNG או WebP — עד 5MB</p>
      {error && <p className="book-image-upload__error" role="alert">{error}</p>}
      {previewUrl && (
        <div className="book-image-upload__preview">
          <img src={previewUrl} alt="תצוגה מקדימה של כריכת הספר" />
          <div>
            <span>תצוגה מקדימה</span>
            <button type="button" className="book-image-upload__remove" onClick={removeImage}>
              הסרת תמונה
            </button>
          </div>
        </div>
      )}
    </div>
  );
}