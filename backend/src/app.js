const express = require('express');
const booksRouter = require('./modules/books/books.routes');

const app = express();

app.use(express.json());

app.use('/api/books', booksRouter);

app.get('/api/health', (request, response) => {
  response.json({ message: 'Hello World from the Dafdafet API!' });
});

module.exports = app;