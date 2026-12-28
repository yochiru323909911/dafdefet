import { API_BASE_URL, getAuthHeaders } from '../../services/api';

export const getMyRequests=async()=>{
    const request=await fetch(`${API_BASE_URL}/api/loan-request/my`,
        {method:'GET',
        headers:getAuthHeaders({'Content-Type': 'application/json'})
        })
    const data= await request.json().catch(() => ({}))
    if(!request.ok)
      throw new Error(data.message||"failed to fetch my requests")
    return data
}
export const getReceivedRequests=async()=>{
    const request=await fetch(`${API_BASE_URL}/api/loan-request/received`,
        {method:'GET',
        headers:getAuthHeaders({'Content-Type': 'application/json'})
        })
    const data= await request.json().catch(() => ({}))
    if(!request.ok)
      throw new Error(data.message||"failed to fetch recevied requests")
    return data
}
export const approveRequest=async(requestId)=>{
    const request=await fetch(`${API_BASE_URL}/api/loan-request/${requestId}/approve`,
        {method:'PATCH',
        headers:getAuthHeaders({'Content-Type': 'application/json'})
        })
    const data= await request.json().catch(() => ({}))
    if(!request.ok)
      throw new Error(data.message||"failed to  approve request")
    return data
}
export const rejectRequest=async(requestId)=>{
    const request=await fetch(`${API_BASE_URL}/api/loan-request/${requestId}/reject`,
        {method:'PATCH',
        headers:getAuthHeaders({'Content-Type': 'application/json'})
        })
    const data= await request.json().catch(() => ({}))
    if(!request.ok)
      throw new Error(data.message||"failed to reject loan")
    return data
}