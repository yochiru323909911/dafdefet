import { useState } from 'react';
import LoanReviewsSection from '../../reviews/components/LoanReviewsSection.jsx'

import './loan.css'
import PickupConfirmation from './PickupConfirmation'
import ReturnConfirmation from './ReturnConfirmation';
function LoanCard({loan,type,pickup,returnBook}) {
    const status=loan.status==="AwaitingPickup"?"ממתין לאיסוף":loan.status==="Active"?"מושאל כעת":loan.status==="Returned"?"הוחזר":loan.status==="Canceled"?"בוטל":"פג תוקף"
    const [showPickup,setShowPickup]=useState(false)
    const [showReturn,setShowReturn]=useState(false)
    const [showReviews, setShowReviews] = useState(false)
    return ( <>
    <li className="loan-card">
        <div className='loan-card-right'>{loan.bookCopyId?.bookId?.imageUrl? <img className='loan-img-book' src={loan.bookCopyId?.bookId?.imageUrl} height={80} width={90}/>:
        <div className='book-image-placeholder loan-img-placeholder'>{loan.bookCopyId?.bookId?.title.charAt(0)}</div>}
       
         <div className='loan-book-details'>
        <span className={`loan-status ${loan.status}`}>{status}</span>
        <p className='title'>{loan.bookCopyId?.bookId?.title}</p>
        <p>{loan.bookCopyId?.bookId?.author} • {loan.lenderId?.fullName?` משאיל: ${loan.lenderId.fullName}`:` שואל: ${loan.borrowerId?.fullName}`}</p>
        {type==="borrowed"&&(<>{loan.status==="Active"&&<p>החזרה עד <span className='loan-date'>{new Date(loan.dueDate).toLocaleDateString('he-IL')}</span> (איחור יחסום השאלות חדשות)</p>}
        {loan.status==="AwaitingPickup"&&<p>לאחר האיסוף תתחיל תקופת השאלה של 14 ימים <span className='loan-date'>{new Date(loan.pickupDeadline).toLocaleDateString('he-IL')}</span>לאיסוף עד </p>}</>)}
        {loan.status==="Returned"&&<p><span className='loan-date'>{new Date(loan.returnedAt).toLocaleDateString('he-IL')} הוחזר בתאריך</span></p>}
        </div></div>
        <div>{type==='lent'&&(<>{
            loan.status==="AwaitingPickup"&&<button className='loan-action-btn' onClick={()=>{setShowPickup(true)}}>אשר לקיחת הספר</button>}
        {loan.status==="Active"&&<button className='loan-action-btn' onClick={()=>{setShowReturn(true)}}>אשר החזרה</button>
        }
        </>)}
        {loan.status==="Returned"&&<button
         className="loan-action-btn"
         onClick={() => setShowReviews(true)}>דרג {type==="lent"?"שואל":"משאיל וספר"}</button>}
        </div>
    </li>
    {showPickup&&<PickupConfirmation onConfirm={async (id) => {
            await pickup(id)
            setShowPickup(false)
        }} onCancel={setShowPickup} loanId={loan._id}/>}
    {showReturn&&<ReturnConfirmation onConfirm={async (id) => {
            await returnBook(id)
            setShowReturn(false)
        }} onCancel={setShowReturn} loanId={loan._id}/>}
    {showReviews && (
       <dialog open className="reviews-dialog">
         <button
      className="dialog-close"
      onClick={() => setShowReviews(false)}
       >
      ✕
     </button>

    <LoanReviewsSection loan={loan} />
  </dialog>
)}
    </> );
    
}

export default LoanCard;