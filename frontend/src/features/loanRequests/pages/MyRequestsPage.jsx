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
  return (
    <div className='requests-table-wrapper'>
      {loanding&&<h2>טוען...</h2>}
      <table className='requests-table'>
        <thead>
                <tr class="request-row">
                  <th class="px-gutter-md py-gutter-sm font-label text-label-md text-light-on-surface-variant font-semibold">ספר ומחבר</th>
                  <th class="px-gutter-md py-gutter-sm font-label text-label-md text-light-on-surface-variant font-semibold">משאיל ומיקום</th>
                  <th class="px-gutter-md py-gutter-sm font-label text-label-md text-light-on-surface-variant font-semibold">תאריך בקשה</th>
                  <th class="px-gutter-md py-gutter-sm font-label text-label-md text-light-on-surface-variant font-semibold">סטטוס</th>
                  <th class="px-gutter-md py-gutter-sm font-label text-label-md text-light-on-surface-variant font-semibold">פעולה</th>
                </tr>
              </thead>
              <tbody className='divide-y divide-light-outline-variant'>
        {
      requests.map(request=><RequestCard key={request._id} request={request}/>)
      }</tbody></table></div>
  )
}

export default MyRequestsPage