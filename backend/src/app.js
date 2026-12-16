import express, { json } from 'express';
import booksRouter from './modules/books/books.routes.js';

const app = express();

app.use(json());

app.use('/api/books', booksRouter);

export default app;