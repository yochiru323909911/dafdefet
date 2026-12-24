import express, { json } from 'express';
import cors from 'cors';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import booksRouter from './modules/books/books.routes.js';
import bookCopiesRouter from './modules/bookCopies/bookCopies.routes.js';
import categoriesRouter from './modules/categories/categories.routes.js';
import genresRouter from './modules/genres/genres.routes.js';
import requestRouter from './modules/loanRequests/loanRequests.routes.js';
import reviewsRouter from './modules/reviews/reviews.routes.js';
import loanRouter from './modules/loans/loans.routes.js'
import authRouter from './modules/auth/auth.routes.js'
import userRouter from './modules/users/users.routes.js'
import loanRouter from './modules/loans/loans.routes.js';
import authRouter from './modules/auth/auth.routes.js';
import userRouter from './modules/users/users.routes.js';
import notificationsRouter from './modules/notifications/notifications.routes.js';
import waitListRouter from './modules/waitlists/waitlists.routes.js'

const app = express();
const uploadsDirectory = resolve(dirname(fileURLToPath(import.meta.url)), '../uploads');

app.use(json());
app.use(cors());
app.use('/uploads', express.static(uploadsDirectory));

app.use('/api/books', booksRouter);
app.use('/api/copies', bookCopiesRouter);
app.use('/api/categories', categoriesRouter);
app.use('/api/genres', genresRouter);
app.use('/api/loan-request',requestRouter)
app.use('/api/reviews', reviewsRouter);
app.use('/api/loan',loanRouter)
app.use('/api/auth', authRouter)
app.use('/api/user',userRouter )
app.use('/api/loan-request', requestRouter);
app.use('/api/loan', loanRouter);
app.use('/api/auth', authRouter);
app.use('/api/user', userRouter);
app.use('/api/notifications', notificationsRouter);
app.use('/api/waitList',waitListRouter )

export default app;
