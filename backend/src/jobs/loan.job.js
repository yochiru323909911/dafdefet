import cron from 'node-cron'
import {expirePickup,checkOverdueLoans,sendDueDateReminders} from '../modules/loans/loans.service.js'
async function runJob(name, job) {
    try {
        await job();
        console.log(`${name} completed successfully`);
    } catch (err) {
        console.error(`${name} failed:`, err);
    }
}
cron.schedule("0 */2 * * * *",async()=>{
 
    await runJob("expirePickup",expirePickup)
    await runJob("checkOverdueLoans",checkOverdueLoans)
    await runJob("sendDueDateReminders",sendDueDateReminders)
    
})