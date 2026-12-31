import {getMyRequests} from '../loanRequests.api.js'
import React from 'react'
import RequestCard from '../components/RequestCard.jsx'
import { useState ,useEffect} from 'react'

const MyRequestsPage = () => {
  const [requests,setRequests]=useState([])
  const [loanding,setLoading]=useState(true)
  useEffect(()=>{
  setLoading(true)
  getMyRequests()
  .then(data=>setRequests(data)).catch(err=>console.error(err))
  .finally(()=>setLoading(false))
  },[])
  return (<>
                 {loanding&&<p className='requests-loading'>טוען...</p>}
    <div className='requests-table-wrapper'>
      <table className='requests-table'>
        <thead>
                <tr class="request-row">
                  <th >ספר ומחבר</th>
                  <th >משאיל ומיקום</th>
                  <th >תאריך בקשה</th>
                  <th >תאריך עדכון</th>
                  <th >סטטוס</th>
                  <th >פעולה</th>
                </tr>
              </thead>
              {requests.length===0&&!loanding?<p className='requests-not-found'>לא נמצאו בקשות</p>:<tbody>{
      [...requests].reverse().map(request=><RequestCard key={request._id} request={request}/>)
      }</tbody>}
        </table></div></>
  )
}

export default MyRequestsPage