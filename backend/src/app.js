const express = require('express');

const app = express();

app.use(express.json());

app.get('/api/health', (request, response) => {
  response.json({ message: 'Hello World from the Dafdafet API!' });
});

module.exports = app;