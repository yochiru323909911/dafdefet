import { useState } from "react";
import '../pages/waitList.css'


function WaitListCard({wait,remove}) {
    const [text,setText]=useState("הסר אותי מהתרעה")
    const hundleRemove=async()=>{
        try{
        setText("מסיר...")
        await remove(wait._id)}
        catch(err){
            setText("הסר אותי מהתרעה")
        }
        
    }
    return ( <>
    
    <div className="waitlist-card">
        <img className="waitlist-img" src={wait.bookCopyId?.bookId?.imageUrl}/>
        <div className="waitlist-info">
        <h5>{wait.bookCopyId?.bookId?.title}</h5>
        <p>{wait.bookCopyId?.bookId?.author}</p>
        </div>
        <button  className="waitlist-remove" onClick={hundleRemove}>{text}</button>
    </div>
    </> );
}

export default WaitListCard;