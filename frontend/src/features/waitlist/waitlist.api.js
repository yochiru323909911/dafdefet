import { API_BASE_URL, getAuthHeaders } from '../../services/api';

export const getMyWaitList=async()=>{
    const request=await fetch(`${API_BASE_URL}/api/waitList/my`,
        {method:'GET',
        headers:getAuthHeaders({'Content-Type': 'application/json'})
        })
    const data= await request.json().catch(() => ({}))
    if(!request.ok)
      throw new Error(data.message||"failed to fetch wait list")
    return data
}
export const removeWaitList=async(waitId)=>{
    const request=await fetch(`${API_BASE_URL}/api/waitList/${waitId}/remove`,
        {method:'PATCH',
        headers:getAuthHeaders({'Content-Type': 'application/json'})
        })
    const data= await request.json().catch(() => ({}))
    if(!request.ok)
      throw new Error(data.message||"failed to remove wait list")
    return data
}