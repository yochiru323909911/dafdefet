import mongoose from 'mongoose';

const bookCopySchema = new mongoose.Schema(
  {
    bookId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Book',
      required: true
    },
    condition: {
      type: String,
      enum: ['new', 'good', 'fair', 'poor'],
    },
    availabilityStatus: {
      type: String,
      enum: ['available', 'unavailable', 'awaiting_pickup', 'borrowed'],
      default: 'available'
    },
    OwnerId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      default: null
    }
  },
  {
    timestamps: true
  }
);

const BookCopy = mongoose.model('BookCopy', bookCopySchema);

export default BookCopy;