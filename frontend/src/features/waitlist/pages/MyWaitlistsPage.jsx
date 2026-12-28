import React from 'react'
import { useState ,useEffect} from 'react'
import { getMyWaitList,removeWaitList } from '../waitlist.api.js'
import WaitListCard from '../components/WaitlistCard.jsx'
import './waitList.css'

const MyWaitlistsPage = () => {
  const [waitList,setWaitList]=useState([])
  const [loanding,setLoading]=useState(true)
  useEffect(()=>{
  setLoading(true)
  getMyWaitList()
  .then(data=>setWaitList(data)).catch(err=>console.error(err))
  .finally(()=>setLoading(false))
  },[])
  const remove=async(id)=>{
    const request=await removeWaitList(id)
    setWaitList(prev=>prev.map(wait=>{
      return wait._id===request._id?{...wait,status:"cancelled"}:wait
    }))
  }
  const activeWait=waitList.filter(wait=>wait.status==="waiting")
  return (
   <>
  


 <div className="waitlists-container">
                 {loanding&&<p className='loading'>טוען...</p>}
    
    {activeWait.length===0&&!loanding?<p className='not-found'>לא נמצאו התרעות פעילות</p>:
    
      activeWait.map(wait=><WaitListCard key={wait._id} wait={wait} remove={remove}/>)
    }</div></>
 
  
  )
}

export default MyWaitlistsPage