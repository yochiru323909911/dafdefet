import './loan.css'
function LoanCard({loan,type}) {
    const status=loan.status==="AwaitingPickup"?"ממתין לאיסוף":loan.status==="Active"?"מושאל כעת":loan.status==="Returned"?"הוחזר":loan.status==="Canceled"?"בוטל":"פג תוקף"
    return ( <>
    <li className="loan-card">
        <div className='loan-card-right'>
        <img className='loan-img-book' src={loan.bookCopyId?.bookId?.imageUrl} height={80} width={90}/>
         <div className='loan-book-details'>
        <span className={`loan-status ${loan.status}`}>{status}</span>
        <p className='title'>{loan.bookCopyId?.bookId?.title}</p>
        <p>{loan.bookCopyId?.bookId?.author} • {loan.lenderId?.fullName?` משאיל: ${loan.lenderId.fullName}`:` שואל: ${loan.borrowerId?.fullName}`}</p>
        <p>{loan.dueDate}</p>
        </div></div>
        <div>{type==='lent'&&<></>}</div>
    </li>
    </> );
}

export default LoanCard;