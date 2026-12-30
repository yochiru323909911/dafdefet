import { port } from './config/env.js';
import { connectDB } from './config/db.js';
import './jobs/loan.job.js';

import app from './app.js';

async function startServer() {
  await connectDB();
  const host = process.env.RENDER ? '0.0.0.0' : '127.0.0.1';
  app.listen(port, host, () => {
    console.log(`Dafdafet API listening at http://${host}:${port}`);
  });
}

startServer().catch((error) => {
  console.error('Failed to start Dafdafet API:', error.message);
  process.exitCode = 1;
});