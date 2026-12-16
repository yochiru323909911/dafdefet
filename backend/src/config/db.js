const mongoose = require('mongoose');
const Book = require('../models/Book');

async function connectDB() {
  const uri = process.env.MONGODB_URI;

  if (!uri) {
    throw new Error('MONGODB_URI is not configured. Set it in backend/.env.');
  }

  await mongoose.connect(uri);
  await Book.init();
  console.log('Connected to MongoDB');
}

module.exports = { connectDB };
