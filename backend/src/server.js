const { port } = require('./config/env');
const { connectDB } = require('./config/db');
const app = require('./app');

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