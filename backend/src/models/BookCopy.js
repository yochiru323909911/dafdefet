import mongoose from 'mongoose';

const bookCopySchema = new mongoose.Schema(
  {
  },
  {
    collection: 'bookCopy',
    timestamps: true,
  },
);

export default mongoose.models.BookCopy || mongoose.model('BookCopy', bookCopySchema);