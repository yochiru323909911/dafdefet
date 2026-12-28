import { useState } from "react";

function RequestRow({request,active,approve,reject}) {
    const [btnText1,setBtnText1]=useState('אישור בקשה')
    const [btnText2,setBtnText2]=useState('דחייה')
    const hundleApprove=async()=>{
    
        setBtnText1('מאשר...')
        await approve(request._id)
        setBtnText1('בקשה אושרה')}
        const hundleReject=async()=>{
        setBtnText2('מעדכן...')
        await reject(request._id)
        setBtnText2('בקשה נדחתה')}
    return ( <>
        <div className="request-row">

      <div className="borrower-info">
        <div>
          <h5>{request.borrowerId?.fullName}</h5>
          <p>
            {new Date(request.requestedAt).toLocaleDateString('he-IL')}
          </p>
        </div>
      </div>
      
      {active && (
        <div className="request-actions">
          <button className="approve-btn" onClick={hundleApprove}>
           {btnText1}
          </button>

          <button className="reject-btn" onClick={hundleReject}>
           {btnText2}
          </button>
        </div>
      )}

    </div>

    </> );
}

export default RequestRow;