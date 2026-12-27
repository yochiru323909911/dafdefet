
import { beforeEach, describe, expect, it, vi } from 'vitest';

const mocks = vi.hoisted(() => ({
  isValidObjectId: vi.fn(),
  isObjectIdOrHexString: vi.fn(),
  bookFindOne: vi.fn(),
  bookFindById: vi.fn(),
  userFindById: vi.fn(),
  bookCopyCreate: vi.fn(),
  bookCopyFind: vi.fn(),
  bookCopyFindOne: vi.fn(),
  bookCopyFindOneAndDelete: vi.fn(),
  categoryFind: vi.fn(),
  genreFind: vi.fn(),
  loanFindOne: vi.fn(),
  loanAggregate: vi.fn(),
  loanRequestFindOne: vi.fn(),
}));

vi.mock('mongoose', () => ({
  default: {
    isValidObjectId: mocks.isValidObjectId,
    isObjectIdOrHexString: mocks.isObjectIdOrHexString,
  },
}));

vi.mock('../../src/models/Book.js', () => ({
  default: {
    findOne: mocks.bookFindOne,
    findById: mocks.bookFindById,
  },
}));

vi.mock('../../src/models/BookCopy.js', () => ({
  default: {
    create: mocks.bookCopyCreate,
    find: mocks.bookCopyFind,
    findOne: mocks.bookCopyFindOne,
    findOneAndDelete: mocks.bookCopyFindOneAndDelete,
  },
}));

vi.mock('../../src/models/Category.js', () => ({
  default: {
    find: mocks.categoryFind,
  },
}));

vi.mock('../../src/models/Genre.js', () => ({
  default: {
    find: mocks.genreFind,
  },
}));

vi.mock('../../src/models/User.js', () => ({
  default: {
    findById: mocks.userFindById,
  },
}));

vi.mock('../../src/models/Loan.js', () => ({
  default: {
    aggregate: mocks.loanAggregate,
    findOne: mocks.loanFindOne,
  },
}));

vi.mock('../../src/models/LoanRequest.js', () => ({
  default: {
    findOne: mocks.loanRequestFindOne,
  },
}));

const {
  createBookCopy,
  deleteBookCopy,
  getBookCopies,
  getBooksByOwner,
} = await import('../../src/modules/bookCopies/bookCopies.service.js');

describe('book copies service', () => {
  beforeEach(() => {
    vi.clearAllMocks();

    mocks.isValidObjectId.mockReturnValue(true);

    mocks.isObjectIdOrHexString.mockImplementation(
      (value) => typeof value === 'string' && /^[a-f\d]{24}$/i.test(value)
    );

    mocks.bookFindById.mockReturnValue({
      lean: vi.fn().mockResolvedValue({ _id: 'book-id' }),
    });
    const ownerQuery = {
      select: vi.fn().mockReturnThis(),
      lean: vi.fn().mockResolvedValue({
        city: 'Haifa',
        address: { street: 'Herzl', houseNumber: '10' },
        pickupLocationGeocodedAt: new Date(),
        pickupLocation: {
          coordinates: {
            type: 'Point',
            coordinates: [34.998, 32.819],
          },
        },
      }),
    };
    mocks.userFindById.mockReturnValue(ownerQuery);

    const bookQuery = {
      select: vi.fn().mockReturnThis(),
      lean: vi.fn().mockResolvedValue({ _id: 'book-id' }),
    };

    mocks.bookFindOne.mockReturnValue(bookQuery);

    mocks.bookCopyCreate.mockResolvedValue({ _id: 'copy-id' });

    mocks.bookCopyFindOne.mockReturnValue({
      lean: vi.fn().mockResolvedValue({ _id: 'copy-id' }),
    });

    mocks.bookCopyFindOneAndDelete.mockResolvedValue({ _id: 'copy-id' });

    mocks.loanFindOne.mockReturnValue({
      lean: vi.fn().mockResolvedValue(null),
    });

    mocks.loanRequestFindOne.mockReturnValue({
      lean: vi.fn().mockResolvedValue(null),
    });

    const emptyReferenceQuery = {
      select: vi.fn().mockReturnThis(),
      lean: vi.fn().mockResolvedValue([]),
    };

    mocks.categoryFind.mockReturnValue(emptyReferenceQuery);
    mocks.genreFind.mockReturnValue(emptyReferenceQuery);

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
    expect(mocks.userFindById).toHaveBeenCalledWith('user-id');
    expect(mocks.userFindById.mock.results[0].value.select).toHaveBeenCalledWith(
      'city address pickupLocation +pickupLocationGeocodedAt',
    );
  });

  it.each([
    ['missing pickup location', undefined],
    [
      'missing coordinates',
      {},
    ],
    [
      'invalid GeoJSON point',
      {
        coordinates: { type: 'LineString', coordinates: [34.998, 32.819] },
      },
    ],
    [
      'out-of-range coordinates',
      {
        coordinates: { type: 'Point', coordinates: [34.998, 95] },
      },
    ],
  ])('does not create a copy with %s', async (_caseName, pickupLocation) => {
    mocks.userFindById.mockReturnValue({
      select: vi.fn().mockReturnThis(),
      lean: vi.fn().mockResolvedValue(
        pickupLocation
          ? {
              city: 'Haifa',
              address: { street: 'Herzl', houseNumber: '10' },
              pickupLocation,
              pickupLocationGeocodedAt: new Date(),
            }
          : {},
      ),
    });

    await expect(createBookCopy('book-id', {
      condition: 'good',
      ownerId: 'user-id',
    })).rejects.toThrow(
      'A verified pickup location is required before offering a book.',
    );
    expect(mocks.bookCopyCreate).not.toHaveBeenCalled();
  });

  it('rejects coordinates without a server-side geocoding timestamp', async () => {
    mocks.userFindById.mockReturnValue({
      select: vi.fn().mockReturnThis(),
      lean: vi.fn().mockResolvedValue({
        pickupLocation: {
          coordinates: {
            type: 'Point',
            coordinates: [34.998, 32.819],
          },
        },
      }),
    });

    await expect(createBookCopy('book-id', {
      condition: 'good',
      ownerId: 'user-id',
    })).rejects.toThrow(
      'A verified pickup location is required before offering a book.',
    );
    expect(mocks.bookCopyCreate).not.toHaveBeenCalled();
  });

  it('rejects a geocoded point without a complete user address', async () => {
    mocks.userFindById.mockReturnValue({
      select: vi.fn().mockReturnThis(),
      lean: vi.fn().mockResolvedValue({
        pickupLocationGeocodedAt: new Date(),
        pickupLocation: {
          coordinates: {
            type: 'Point',
            coordinates: [34.998, 32.819],
          },
        },
      }),
    });

    await expect(createBookCopy('book-id', {
      condition: 'good',
      ownerId: 'user-id',
    })).rejects.toThrow(
      'A verified pickup location is required before offering a book.',
    );
    expect(mocks.bookCopyCreate).not.toHaveBeenCalled();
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
    const categoryId = '507f1f77bcf86cd799439011';
    const genreId = '507f191e810c19729de860ea';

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
            imageUrl: '/uploads/book-covers/cover.jpg',
            coverUrl: '/uploads/book-covers/legacy-cover.jpg',
            category: categoryId,
            genre: genreId,
          },
        },
      ]),
    };

    mocks.bookCopyFind.mockReturnValueOnce(copiesQuery);

    const categoryQuery = {
      select: vi.fn().mockReturnThis(),
      lean: vi.fn().mockResolvedValue([
        { _id: categoryId, name: 'Fiction' },
      ]),
    };

    const genreQuery = {
      select: vi.fn().mockReturnThis(),
      lean: vi.fn().mockResolvedValue([
        { _id: genreId, name: 'Fantasy' },
      ]),
    };

    mocks.categoryFind.mockReturnValueOnce(categoryQuery);
    mocks.genreFind.mockReturnValueOnce(genreQuery);

    const copies = await getBooksByOwner('user-id');

    expect(mocks.bookCopyFind).toHaveBeenCalledWith({
      OwnerId: 'user-id',
    });

    expect(copiesQuery.populate).toHaveBeenCalledWith({
      path: 'bookId',
      match: { isDeleted: false },
      select: 'title author imageUrl coverUrl cover category genre',
    });

    expect(mocks.categoryFind).toHaveBeenCalledWith({
      _id: { $in: [categoryId] },
    });

    expect(mocks.genreFind).toHaveBeenCalledWith({
      _id: { $in: [genreId] },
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
          imageUrl: '/uploads/book-covers/cover.jpg',
          coverUrl: '/uploads/book-covers/legacy-cover.jpg',
          category: { _id: categoryId, name: 'Fiction' },
          genre: { _id: genreId, name: 'Fantasy' },
        },
      },
    ]);
  });

  it('keeps owned copies loadable when legacy category and genre values are strings', async () => {
    const copiesQuery = {
      populate: vi.fn().mockReturnThis(),
      lean: vi.fn().mockResolvedValue([
        {
          _id: 'copy-id',
          bookId: {
            _id: 'book-id',
            title: 'Legacy book',
            category: 'ילדים',
            genre: 'פנטזיה',
          },
        },
      ]),
    };

    mocks.bookCopyFind.mockReturnValueOnce(copiesQuery);

    const copies = await getBooksByOwner('user-id');

    expect(mocks.categoryFind).not.toHaveBeenCalled();
    expect(mocks.genreFind).not.toHaveBeenCalled();

    expect(copies).toEqual([
      {
        _id: 'copy-id',
        book: {
          _id: 'book-id',
          title: 'Legacy book',
          category: { name: 'ילדים' },
          genre: { name: 'פנטזיה' },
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

  it('deletes only a copy owned by the user, leaving its book unchanged', async () => {
    await deleteBookCopy('owner-id', 'copy-id');

    expect(mocks.bookCopyFindOne).toHaveBeenCalledWith({
      _id: 'copy-id',
      OwnerId: 'owner-id',
    });

    expect(mocks.bookCopyFindOneAndDelete).toHaveBeenCalledWith({
      _id: 'copy-id',
      OwnerId: 'owner-id',
    });

    expect(mocks.bookFindById).not.toHaveBeenCalled();
  });

  it('blocks deleting a copy with an active loan', async () => {
    mocks.loanFindOne.mockReturnValue({
      lean: vi.fn().mockResolvedValue({ _id: 'loan-id' }),
    });

    await expect(deleteBookCopy('owner-id', 'copy-id')).rejects.toMatchObject({
      status: 409,
    });

    expect(mocks.bookCopyFindOneAndDelete).not.toHaveBeenCalled();
  });

  it('blocks deleting a copy with a pending loan request', async () => {
    mocks.loanRequestFindOne.mockReturnValue({
      lean: vi.fn().mockResolvedValue({ _id: 'request-id' }),
    });

    await expect(deleteBookCopy('owner-id', 'copy-id')).rejects.toMatchObject({
      status: 409,
    });

    expect(mocks.bookCopyFindOneAndDelete).not.toHaveBeenCalled();
  });
});
