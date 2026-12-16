const mongoose = require('mongoose');

const bookSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: true,
      trim: true,
    },
    author: {
      type: String,
      trim: true,
    },
    category: {
      type: String,
      trim: true,
    },
    genre: {
      type: String,
      trim: true,
    },
  },
  {
    collection: 'books',
    timestamps: true,
  },
);

module.exports = mongoose.models.Book || mongoose.model('Book', bookSchema);