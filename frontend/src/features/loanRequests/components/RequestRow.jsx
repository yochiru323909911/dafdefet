
import { useState } from "react";
import { Link } from "react-router";

function RequestRow({ request, active, approve, reject }) {
    const [btnText1, setBtnText1] = useState('אישור בקשה');
    const [btnText2, setBtnText2] = useState('דחייה');

    const hundleApprove = async () => {
        setBtnText1('מאשר...');
        await approve(request._id);
        setBtnText1('בקשה אושרה');
    };

    const hundleReject = async () => {
        setBtnText2('מעדכן...');
        await reject(request._id);
        setBtnText2('בקשה נדחתה');
    };

    const rating = request.borrowerId?.rating || 0;

    return (
        <>
            <div className="request-line">

                <div className="borrower-info">
                    <div>
                        <div className="borrower-name-rating">

                            {request.borrowerId?._id ? (
                                <Link
                                    to={`/users/${request.borrowerId._id}`}
                                    className="request-borrower-link"
                                >
                                    <h5>{request.borrowerId?.fullName}</h5>
                                </Link>
                            ) : (
                                <h5>{request.borrowerId?.fullName}</h5>
                            )}

                            <div className="account-rating request-borrower-rating">
                                <span className="rating-stars request-rating">
                                    {"★".repeat(Math.round(rating))}
                                    {"☆".repeat(5 - Math.round(rating))}
                                </span>

                                <span className="request-rating">
                                    {rating.toFixed(1)}
                                </span>
                            </div>
                        </div>

                        <p>
                            הוגשה :{new Date(request.requestedAt).toLocaleDateString('he-IL')}
                        </p>

                        <p>
                            <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" height="15px" width="15px" fill="#1f1f1f">
                                <path d="M4.05,21Q3.6,21 3.3,20.7T3,19.95V15.9q0-0.33 0.23-0.59T3.8,14.95l3.45-0.7Q7.6,14.2 7.96,14.31q0.36,0.11 0.59,0.34L10.9,17q0.95-0.55 1.8-1.21t1.63-1.44q0.82-0.8 1.51-1.66q0.69-0.86 1.19-1.79L14.6,8.45q-0.2-0.2-0.28-0.48T14.3,7.3l0.65-3.5Q15,3.47 15.28,3.24T15.9,3h4.05Q20.4,3 20.7,3.3T21,4.05q0,3.13-1.36,6.18t-3.86,5.55q-2.5,2.5-5.55,3.86T4.05,21ZM17.95,9q0.43-0.98 0.65-1.98T18.95,5h-2.2L16.3,7.35L17.95,9ZM9,17.9L7.35,16.25L5,16.75v2.2q1.03-0.07 2.03-0.35T9,17.9ZM17.95,9ZM9,17.9Z" />
                            </svg>
                            {request.borrowerId?.phone}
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
        </>
    );
}

export default RequestRow;
