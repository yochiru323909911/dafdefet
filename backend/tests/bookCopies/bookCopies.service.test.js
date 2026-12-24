
import { beforeEach, describe, expect, it, vi } from 'vitest';

const mocks = vi.hoisted(() => ({
  isValidObjectId: vi.fn(),
  bookFindOne: vi.fn(),
  bookCopyCreate: vi.fn(),
  bookCopyFind: vi.fn(),
  loanAggregate: vi.fn(),
}));

vi.mock('mongoose', () => ({
  default: {
    isValidObjectId: mocks.isValidObjectId,
  },
}));

vi.mock('../../src/models/Book.js', () => ({
  default: {
    findOne: mocks.bookFindOne,
  },
}));

vi.mock('../../src/models/BookCopy.js', () => ({
  default: {
    create: mocks.bookCopyCreate,
    find: mocks.bookCopyFind,
  },
}));

vi.mock('../../src/models/Loan.js', () => ({
  default: {
    aggregate: mocks.loanAggregate,
  },
}));

const { createBookCopy, getBookCopies, getBooksByOwner } = await import(
  '../../src/modules/bookCopies/bookCopies.service.js'
);

describe('book copies service', () => {
  beforeEach(() => {
    vi.clearAllMocks();

    mocks.isValidObjectId.mockReturnValue(true);

    const bookQuery = {
      select: vi.fn().mockReturnThis(),
      lean: vi.fn().mockResolvedValue({ _id: 'book-id' }),
    };

    mocks.bookFindOne.mockReturnValue(bookQuery);

    mocks.bookCopyCreate.mockResolvedValue({ _id: 'copy-id' });

    const copiesQuery = {
      populate: vi.fn().mockReturnThis(),
      lean: vi.fn().mockResolvedValue([
        {
          _id: 'copy-id',
          OwnerId: {
            _id: 'lender-id',
            fullName: 'Lender',
            city: 'Haifa',
            address: { street: 'Main St', houseNumber: '10' },
          },
        },
      ]),
    };

    mocks.bookCopyFind.mockReturnValue(copiesQuery);

    mocks.loanAggregate.mockResolvedValue([
      { _id: 'lender-id', completedLoansCount: 2 },
    ]);
  });

  it('saves the authenticated user as the copy owner', async () => {
    await createBookCopy('book-id', {
      condition: 'good',
      ownerId: 'user-id',
    });

    expect(mocks.bookFindOne).toHaveBeenCalledWith({
      _id: 'book-id',
      isDeleted: false,
    });

    expect(mocks.bookCopyCreate).toHaveBeenCalledWith({
      bookId: 'book-id',
      condition: 'good',
      availabilityStatus: 'available',
      OwnerId: 'user-id',
    });
  });

  it('rejects a copy without a valid owner', async () => {
    mocks.isValidObjectId.mockReturnValueOnce(true).mockReturnValueOnce(false);

    await expect(createBookCopy('book-id')).rejects.toThrow(
      'Valid owner is required.',
    );

    expect(mocks.bookFindOne).not.toHaveBeenCalled();
    expect(mocks.bookCopyCreate).not.toHaveBeenCalled();
  });

  it('returns public lender details and completed loan counts', async () => {
    const copies = await getBookCopies('book-id');

    expect(mocks.bookFindOne).toHaveBeenCalledWith({
      _id: 'book-id',
      isDeleted: false,
    });

    expect(mocks.bookFindOne.mock.results[0].value.select)
      .toHaveBeenCalledWith('_id');

    expect(mocks.bookCopyFind).toHaveBeenCalledWith({
      bookId: 'book-id',
    });

    expect(mocks.bookCopyFind.mock.results[0].value.populate).toHaveBeenCalledWith(
      'OwnerId',
      'fullName city address',
    );

    expect(mocks.loanAggregate).toHaveBeenCalledWith([
      {
        $match: {
          lenderId: { $in: ['lender-id'] },
          status: 'Returned',
        },
      },
      {
        $group: {
          _id: '$lenderId',
          completedLoansCount: { $sum: 1 },
        },
      },
    ]);

    expect(copies[0].OwnerId).toEqual({
      _id: 'lender-id',
      fullName: 'Lender',
      city: 'Haifa',
      address: { street: 'Main St', houseNumber: '10' },
      rating: null,
      completedLoansCount: 2,
    });
  });

  it('returns owned copies with their populated book details', async () => {
    const copiesQuery = {
      populate: vi.fn().mockReturnThis(),
      lean: vi.fn().mockResolvedValue([
        {
          _id: 'copy-id',
          condition: 'good',
          availabilityStatus: 'available',
          bookId: {
            _id: 'book-id',
            title: 'Book title',
            author: 'Book author',
            category: { _id: 'category-id', name: 'Fiction' },
            genre: { _id: 'genre-id', name: 'Fantasy' },
          },
        },
      ]),
    };

    mocks.bookCopyFind.mockReturnValueOnce(copiesQuery);

    const copies = await getBooksByOwner('user-id');

    expect(mocks.bookCopyFind).toHaveBeenCalledWith({
      OwnerId: 'user-id',
    });

    expect(copiesQuery.populate).toHaveBeenCalledWith({
      path: 'bookId',
      match: { isDeleted: false },
      select: 'title author category genre',
      populate: [
        { path: 'category', select: 'name' },
        { path: 'genre', select: 'name' },
      ],
    });

    expect(copies).toEqual([
      {
        _id: 'copy-id',
        condition: 'good',
        availabilityStatus: 'available',
        book: {
          _id: 'book-id',
          title: 'Book title',
          author: 'Book author',
          category: { _id: 'category-id', name: 'Fiction' },
          genre: { _id: 'genre-id', name: 'Fantasy' },
        },
      },
    ]);
  });

  it('rejects an invalid owner id when fetching owned copies', async () => {
    mocks.isValidObjectId.mockReturnValueOnce(false);

    await expect(getBooksByOwner('invalid-id')).rejects.toThrow(
      'Invalid owner id.',
    );

    expect(mocks.bookCopyFind).not.toHaveBeenCalled();
  });
});
