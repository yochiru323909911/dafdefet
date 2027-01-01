import { NavLink } from 'react-router';
import '../pages/myRequests.css'
function RequestCard({request,type}) {
    const status={
        "Pending":"ממתין לאישור",
      "Approved":"אושר",
      "Rejected":'נדחתה ע"י המשאיל',
      "Canceled":"בוטל",
      "Expired" :"פג תוקף(48 שעות)"
    }
    return ( <>
    <tr className='request-row'>
       <td class="px-gutter-md py-gutter-sm">
                    <div className='book-title'>{request.bookCopyId?.bookId?.title}</div>
                    <div className='book-author'>{request.bookCopyId?.bookId?.author}</div>
                  </td>
                  <td><span className='lender-name'>{type?request.borrowerId?.fullName:request.bookCopyId?.OwnerId?.fullName}</span> • <span className='lender-location'>{type?request.borrowerId?.city:request.bookCopyId?.OwnerId?.city} </span></td>
                  <td className='request-date'>{new Date(request.requestedAt).toLocaleDateString('he-IL')}</td>
                  <td className='request-date'>{request.respondedAt?<>{new Date(request.respondedAt).toLocaleDateString('he-IL')}</>:<>--</>}</td>
                  <td >
                    
                    <span className={`request-status status-${request.status}`}>{status[request.status]}</span>
                  </td>
                  <td >
                    <NavLink className='request-action' to={`/books-catalog/${request.bookCopyId?.bookId?._id}`}>לעמוד הספר</NavLink>
                 </td>



       
    </tr> 
       
    </> );
}

export default RequestCard;