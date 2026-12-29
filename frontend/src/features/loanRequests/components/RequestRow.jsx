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
        const rating=request.borrowerId?.rating||0
    return ( <>
        <div className="request-line">

      <div className="borrower-info">
        <div>
          <h5>{request.borrowerId?.fullName}</h5>
          <p>
             <div className="account-rating request-borrower-rating">
            <span className="rating-stars request-rating">
              {"★".repeat(Math.round(rating))}
              {"☆".repeat(5 - Math.round(rating))}
            </span>

            <span className="request-rating">{rating.toFixed(1)}</span>
          </div>
            {new Date(request.requestedAt).toLocaleDateString('he-IL')}
          </p>
          <p> <svg xmlns="http://www.w3.org/2000/svg" width="24px" height="24px" viewBox="0 0 24 24" fill="#1f1f1f"><image width="24" height="24" href="data:image/webp;base64,UklGRngCAABXRUJQVlA4WAoAAAAYAAAAFwAAFwAAQUxQSMsAAAAN/6Gwbds2BinpnhEREABFIumObMZU5maWPl111iIZP2hhJqTBQAUBxNi2VTW483CIu7t7wuq/q9j7t4SI/its2waZ1DGf8V4FAADCAAAAAAAAAAAAAAAQvf6jUophubbST7UIbbcnt3ed1C3E8U2b5cPN/mLayOJip+7+d4Grk9N5Dk/r9fr/HV4PM/hc/Uas40YUu60gHgdbf7oNi/ByOc4+ONfhfFQJ4et80Iwl7c26MRxd9347PRd4Dppnbynk3XxOqQwAAAglAQBWUDggxAAAAPAEAJ0BKhgAGAAuaUikUiIlpaWFgGhLSG2pvmRbgH8A/FUCsYgQp8hOuQaeHs3ugAD+9y7//piv/0f//zE6B/1p//XG/x0LPK5vj1F+ZN//E7WvvtPeTpY2IZi3V989m3P/+Tb/iz+9fuWgWfk4ANB/n7/a8ePqKR/P3/zRf/maP/XYTfn+Kl/6mdxY8rleffyKs7VdlFt0bKebHxnpFyGKgGE2Rv6PRnUPucDDF+jdOw/Hwihqe/u/ST7MY+08GcAAAABFWElGugAAAEV4aWYAAElJKgAIAAAABgASAQMAAQAAAAEAAAAaAQUAAQAAAFYAAAAbAQUAAQAAAF4AAAAoAQMAAQAAAAIAAAATAgMAAQAAAAEAAABphwQAAQAAAGYAAAAAAAAAOGMAAOgDAAA4YwAA6AMAAAYAAJAHAAQAAAAwMjEwAZEHAAQAAAABAgMAAKAHAAQAAAAwMTAwAaADAAEAAAD//wAAAqAEAAEAAAAYAAAAA6AEAAEAAAAYAAAAAAAAAA=="/></svg>
          {request.borrowerId?.phone}</p>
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