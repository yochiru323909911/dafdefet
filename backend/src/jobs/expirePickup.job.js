import cron from 'node-cron'
import {expirePickup} from '../modules/loans/loans.service.js'
cron.schedule("0 0 * * * *",async()=>{
 try{
    await expirePickup()
    console.log("succesfully expirePickup");
    
 }
 catch(err){
    console.log("failed expirePickup" ,err);
    
 }
})