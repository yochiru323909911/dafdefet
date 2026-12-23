
const BookFilters = ({
  searchTerm,
  onSearchTermChange,
  selectedCategories = [],
  onCategoriesChange,
  selectedGenres = [],
  onGenresChange,
  sortBy = 'title',
  onSortByChange,
  onlyAvailable = false,
  onOnlyAvailableChange,
  categories = [],
  genres = [],
}) => {
  const toggleOption = (selectedOptions, onChange, optionId) => {
    onChange(
      selectedOptions.includes(optionId)
        ? selectedOptions.filter((selectedId) => selectedId !== optionId)
        : [...selectedOptions, optionId],
    )
  }

  return (
    <section className="book-filters" dir="rtl" aria-label="חיפוש, סינון ומיון">
      <div className="book-filters__row">
        <label className="book-search">
          <span className="sr-only">חיפוש ספר או מחבר</span>
          <span className="book-search__icon" aria-hidden="true">⌕</span>
          <input
            type="search"
            placeholder="חיפוש לפי שם ספר או שם מחבר..."
            value={searchTerm}
            onChange={(event) => {
              onSearchTermChange(event.target.value)
            }}
          />
        </label>

        <label className="book-sort">
          <span>מיון:</span>
          <select
            value={sortBy}
            onChange={(event) => onSortByChange(event.target.value)}
            aria-label="מיון ספרים"
          >
            <option value="title">שם הספר (א-ת)</option>
            <option value="author">שם המחבר (א-ת)</option>
            <option value="latest">הספרים החדשים</option>
          </select>
        </label>

        <label className="book-available">
          <input
            type="checkbox"
            checked={onlyAvailable}
            onChange={(event) => onOnlyAvailableChange(event.target.checked)}
          />
          <span>זמינים להשאלה בלבד</span>
        </label>
      </div>

      <details className="catalog-filter-disclosure">
        <summary>
          <span>סינון לפי קטגוריה וז&apos;אנר</span>
          <span className="catalog-filter-count">
            {selectedCategories.length + selectedGenres.length
              ? `${selectedCategories.length + selectedGenres.length} נבחרו`
              : 'ללא סינון'}
          </span>
        </summary>
        <div className="catalog-filter-groups">
          <fieldset className="catalog-filter-group">
            <legend>קטגוריות</legend>
            <div className="genre-filters">
              <button
                type="button"
                className={!selectedCategories.length ? 'genre-chip genre-chip--active' : 'genre-chip'}
                aria-pressed={!selectedCategories.length}
                onClick={() => onCategoriesChange([])}
              >
                הכל
              </button>
              {categories.map((option) => (
                <button
                  type="button"
                  key={option._id}
                  className={selectedCategories.includes(option._id) ? 'genre-chip genre-chip--active' : 'genre-chip'}
                  aria-pressed={selectedCategories.includes(option._id)}
                  onClick={() => toggleOption(selectedCategories, onCategoriesChange, option._id)}
                >
                  {option.name}
                </button>
              ))}
            </div>
          </fieldset>

          <fieldset className="catalog-filter-group">
            <legend>ז&apos;אנרים</legend>
            <div className="genre-filters">
              <button
                type="button"
                className={!selectedGenres.length ? 'genre-chip genre-chip--active' : 'genre-chip'}
                aria-pressed={!selectedGenres.length}
                onClick={() => onGenresChange([])}
              >
                הכל
              </button>
              {genres.map((option) => (
                <button
                  type="button"
                  key={option._id}
                  className={selectedGenres.includes(option._id) ? 'genre-chip genre-chip--active' : 'genre-chip'}
                  aria-pressed={selectedGenres.includes(option._id)}
                  onClick={() => toggleOption(selectedGenres, onGenresChange, option._id)}
                >
                  {option.name}
                </button>
              ))}
            </div>
          </fieldset>
        </div>
      </details>
    </section>
  )
}

export default BookFilters