import mongoose from 'mongoose';

const bookSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: true,
      trim: true
    },
    author: {
      type: String,
      trim: true
    },
    imageUrl: {
      type: String,
      trim: true
    },
    category: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Category',
      required: true
    },
    genre: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Genre',
      required: true
    },

    // Average rating of the book
    rating: {
      type: Number,
      default: 0,
      min: 0,
      max: 5
    },

    // Number of active reviews for the book
    ratingCount: {
      type: Number,
      default: 0,
      min: 0
    },

    // Added for Admin: allows soft deletion of books without deleting their history
    isDeleted: {
      type: Boolean,
      default: false
    },

    description: {
      type: String,
      trim: true,
      default: '',
    },
  },
  {
    collection: 'books',
    timestamps: true
  }
);

export default mongoose.models.Book || mongoose.model('Book', bookSchema);