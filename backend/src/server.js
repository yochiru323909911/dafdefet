import { port } from './config/env.js';
import { connectDB } from './config/db.js';
import './jobs/overdueLoans.job.js';
import './jobs/expirePickup.job.js';
import './jobs/dueDateReminder.job.js';
import app from './app.js';

async function startServer() {
  await connectDB();

  app.listen(port, '127.0.0.1', () => {
    console.log(`Dafdafet API listening at http://127.0.0.1:${port}`);
  });
}

startServer().catch((error) => {
  console.error('Failed to start Dafdafet API:', error.message);
  process.exitCode = 1;
});