import express, { json } from 'express';
import cors from 'cors';

import booksRouter from './modules/books/books.routes.js';
import bookCopiesRouter from './modules/bookCopies/bookCopies.routes.js';
import categoriesRouter from './modules/categories/categories.routes.js';
import genresRouter from './modules/genres/genres.routes.js';
import requestRouter from './modules/loanRequests/loanRequests.routes.js';
import loanRouter from './modules/loans/loans.routes.js';
import authRouter from './modules/auth/auth.routes.js';
import userRouter from './modules/users/users.routes.js';
import notificationsRouter from './modules/notifications/notifications.routes.js';

const app = express();

app.use(json());
app.use(cors());

app.use('/api/books', booksRouter);
app.use('/api/copies', bookCopiesRouter);
app.use('/api/categories', categoriesRouter);
app.use('/api/genres', genresRouter);
app.use('/api/loan-request', requestRouter);
app.use('/api/loan', loanRouter);
app.use('/api/auth', authRouter);
app.use('/api/user', userRouter);
app.use('/api/notifications', notificationsRouter);

export default app;
