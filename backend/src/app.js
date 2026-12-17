import express, { json } from 'express';
import booksRouter from './modules/books/books.routes.js';
import requestRouter from './modules/loanRequests/loanRequests.routes.js';

const app = express();

app.use(json());

app.use('/api/books', booksRouter);
app.use('/api/loan-request',requestRouter)

export default app;