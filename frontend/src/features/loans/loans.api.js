import { API_BASE_URL, getAuthHeaders } from '../../services/api';

export const getBorrowedLoans=async()=>{
    const request=await fetch(`${API_BASE_URL}/api/loan/myBorrowed`,
        {method:'GET',
        headers:getAuthHeaders({'Content-Type': 'application/json'})
        })
    const data= await request.json().catch(() => ({}))
    if(!request.ok)
      throw new Error(data.message||"failed to fetch borrowed loan")
    return data
}
export const getlentLoans=async()=>{
    const request=await fetch(`${API_BASE_URL}/api/loan/myLent`,
        {method:'GET',
        headers:getAuthHeaders({'Content-Type': 'application/json'})
        })
    const data= await request.json().catch(() => ({}))
    if(!request.ok)
      throw new Error(data.message||"failed to fetch borrowed loan")
    return data
}