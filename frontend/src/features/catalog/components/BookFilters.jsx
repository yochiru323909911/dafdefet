
const BookFilters = ({
  searchTerm,
  onSearchTermChange,
  author,
  onAuthorChange,
  category,
  onCategoryChange,
  genre,
  onGenreChange,
  categories = [],
  genres = [],
}) => {
  return (
    <div className="book-filters" dir="rtl">
      <input
        type="text"
        placeholder="חיפוש ספרים..."
        value={searchTerm}
        onChange={(event) => onSearchTermChange(event.target.value)}
      />
      <input
        type="text"
        placeholder="סינון לפי מחבר..."
        value={author}
        onChange={(event) => onAuthorChange(event.target.value)}
        aria-label="סינון לפי מחבר"
      />
      <select
        value={category}
        onChange={(event) => onCategoryChange(event.target.value)}
        aria-label="סינון לפי קטגוריה"
      >
        <option value="">כל הקטגוריות</option>
        {categories.map((option) => (
          <option key={option._id} value={option._id}>
            {option.name}
          </option>
        ))}
      </select>
      <select
        value={genre}
        onChange={(event) => onGenreChange(event.target.value)}
        aria-label="סינון לפי ז'אנר"
      >
        <option value="">כל הז'אנרים</option>
        {genres.map((option) => (
          <option key={option._id} value={option._id}>
            {option.name}
          </option>
        ))}
      </select>
    </div>
  )
}

export default BookFilters