import RequestRow from "./RequestRow";
import '../pages/receivedRequests.css'
function RequestByBook({group,approve,reject}) {
  
    const book=group.bookCopy.bookId
    return ( <>
     <div className="book-requests-card">

      <div className="book-requests-header">

        <div className="book-info">
          {book.imageUrl ? (
  <img src={book.imageUrl} alt={book.title} />
) : (
  <div className="book-image-placeholder">
    {book.title?.charAt(0)}
  </div>
)}

          <div>
            <h3>{book.title}</h3>
            <p>{book.author}</p>
          </div>
        </div>

        <div className="book-requests-count">
          {group.requests.length} בקשות ממתינות
        </div>

      </div>

      <div className="book-requests-list">
        {group.requests.map(request => (
          <RequestRow
            key={request._id}
            request={request}
            active={true}
            approve={approve}
            reject={reject}
          />
        ))}
      </div>

    </div>
    </> );
}

export default RequestByBook;