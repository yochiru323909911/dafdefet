import cron from 'node-cron'
import {expirePickup} from '../modules/loans/loans.service.js'
cron.schedule("*/1 * * * *",async()=>{
 try{
    await expirePickup()
    console.log("succesfully expirePickup");
    
 }
 catch(err){
    console.log("failed expirePickup" ,err);
    
 }
})