import express, { json } from 'express';
import cors from 'cors';
import booksRouter from './modules/books/books.routes.js';
import bookCopiesRouter from './modules/bookCopies/bookCopies.routes.js';
import categoriesRouter from './modules/categories/categories.routes.js';
import genresRouter from './modules/genres/genres.routes.js';
import requestRouter from './modules/loanRequests/loanRequests.routes.js';
import reviewsRouter from './modules/reviews/reviews.routes.js';

const app = express();

app.use(json());
app.use(cors());

app.use('/api/books', booksRouter);

app.use('/api/books/:id/copies', bookCopiesRouter);
app.use('/api/categories', categoriesRouter);
app.use('/api/genres', genresRouter);
app.use('/api/loan-request',requestRouter)
app.use('/api/reviews', reviewsRouter);

export default app;