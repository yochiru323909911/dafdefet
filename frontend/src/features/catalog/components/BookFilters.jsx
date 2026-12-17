

const BookFilters = ({ searchTerm, onSearchTermChange }) => {
    return       <input
        type="text"
        placeholder="חיפוש ספרים..."
        value={searchTerm}
        onChange={(e) => onSearchTermChange(e.target.value)}
      />
}

export default BookFilters