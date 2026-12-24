import { useState } from "react"
function PickupConfirmation({onConfirm,onCancel,loanId}) {
     const [btnText,setBtnText]=useState("מאשר")
            const handleConfirm = async () => {
            setBtnText("מאשר...")
    
            try {
                await onConfirm(loanId)
            } catch (error) {
                setBtnText("מאשר")
            }
        }
    return (<div>
        <div className="confirmation-overlay">
<div className="confirmation-modal">
<div className="confirmation-icon">📚</div>
    האם לאשר את לקיחת הספר?
    <div className="confirmation-actions">
    <button className="confirm-btn" disabled={btnText === "מאשר..."} onClick={handleConfirm}>{btnText}</button>
    <button className="cancel-btn" disabled={btnText==="מאשר..."} onClick={()=>{onCancel(false)}}>ביטול</button></div>
    </div>
    </div></div>);
}

export default PickupConfirmation;