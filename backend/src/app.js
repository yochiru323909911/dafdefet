const express = require('express');
const booksRouter = require('./modules/books/books.routes');

const app = express();

app.use(express.json());

app.use('/api/books', booksRouter);

module.exports = app;