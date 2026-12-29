import {approveRequest, getReceivedRequests, rejectRequest} from '../loanRequests.api.js'
import React from 'react'
import RequestCard from '../components/RequestCard.jsx'
import { useState ,useEffect} from 'react'
import RequestByBook from '../components/RequestByBook.jsx'
import './receivedRequests.css'

const ReceivedRequestsPage = ({setRequestsCount}) => {
  const [requests,setRequests]=useState([])
  const [loanding,setLoading]=useState(true)
  useEffect(()=>{
  setLoading(true)
  getReceivedRequests()
  .then(data=>setRequests(data)).catch(err=>console.error(err))
  .finally(()=>setLoading(false))
  },[])
  const activeRequests = requests.filter(
  request => request.status === 'Pending'
);
if (!loanding)setRequestsCount(activeRequests.length)
const inactiveRequests = requests.filter(
  request => request.status !== 'Pending'
);
const approve = async (requestId) => {
  try {
    const approvedRequest = await approveRequest(requestId);

    console.log("approvedRequest:", approvedRequest);

    const copyId = approvedRequest.bookCopyId;

    setRequests(prev =>
      prev.map(request => {
        if (request.bookCopyId?._id === copyId) {
          return {
            ...request,
            status: request._id === requestId
              ? 'Approved'
              : request.status === 'Pending'
                ? 'Rejected'
                : request.status,respondedAt:new Date()
          };
        }

        return request;
      })
    );

  } catch (err) {
    console.error(err.message);
  }
};
const reject=async(requestId)=>{
  try{
    const approvedRequest=await rejectRequest(requestId)
        const copyId = approvedRequest.bookCopyId;
    setRequests(prev=>prev.map(request=> 
        request._id === requestId
          ? { ...request, status: 'Rejected',respondedAt:new Date() }
          : request
    ))}
  catch(err){
    console.error(err.message)
  }

}
const groupedRequests = activeRequests.reduce((groups, request) => {
  const copyId = request.bookCopyId?._id;

  if (!groups[copyId]) {
    groups[copyId] = {
      bookCopy: request.bookCopyId,
      requests: []
    };
  }

  groups[copyId].requests.push(request);
  return groups;
}, {});
  return (<div className='received-requests-page'>
    <h2>בקשות פעילות</h2>
    {loanding&&<p className='requests-loading'>טוען...</p>}
    {activeRequests.length===0&&!loanding?<p className='requests-not-found'>לא נמצאו בקשות פעילות</p>
    :<>{Object.values(groupedRequests).map(group=><RequestByBook
    key={group.bookCopy._id} group={group} approve={approve} reject={reject}/>)}</>}
    <h2>בקשות קודמות</h2>
    {loanding&&<p className='requests-loading'>טוען...</p>}
        {inactiveRequests.length===0&&!loanding?<p className='requests-not-found'>לא נמצאו בקשות קודמות</p>
    :<div className='requests-table-wrapper'>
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
      <tbody>
    {inactiveRequests.map(request=><RequestCard request={request}/>)}</tbody></table>
   </div>}
   </div>
  )
}

export default ReceivedRequestsPage