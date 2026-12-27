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
      throw new Error(data.message||"failed to fetch lent loan")
    return data
}
export const pickupLoan=async(loanId)=>{
    const request=await fetch(`${API_BASE_URL}/api/loan/${loanId}/pickup`,
        {method:'PATCH',
        headers:getAuthHeaders({'Content-Type': 'application/json'})
        })
    const data= await request.json().catch(() => ({}))
    if(!request.ok)
      throw new Error(data.message||"failed to pickup loan")
    return data
}
export const returnLoan=async(loanId)=>{
    const request=await fetch(`${API_BASE_URL}/api/loan/${loanId}/return`,
        {method:'PATCH',
        headers:getAuthHeaders({'Content-Type': 'application/json'})
        })
    const data= await request.json().catch(() => ({}))
    if(!request.ok)
      throw new Error(data.message||"failed to return loan")
    return data
}