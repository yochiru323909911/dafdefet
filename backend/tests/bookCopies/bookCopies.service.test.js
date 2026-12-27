import { beforeEach, describe, expect, it, vi } from 'vitest';

const mocks = vi.hoisted(() => ({
  isValidObjectId: vi.fn(),
  bookFindById: vi.fn(),
  userFindById: vi.fn(),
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
    findById: mocks.bookFindById,
  },
}));

vi.mock('../../src/models/BookCopy.js', () => ({
  default: {
    create: mocks.bookCopyCreate,
    find: mocks.bookCopyFind,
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
  },
}));

const { createBookCopy, getBookCopies, getBooksByOwner } = await import(
  '../../src/modules/bookCopies/bookCopies.service.js'
);

describe('book copies service', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mocks.isValidObjectId.mockReturnValue(true);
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
    expect(mocks.bookFindById).not.toHaveBeenCalled();
    expect(mocks.bookCopyCreate).not.toHaveBeenCalled();
  });

  it('returns public lender details and completed loan counts', async () => {
    const copies = await getBookCopies('book-id');

    expect(mocks.bookCopyFind).toHaveBeenCalledWith({ bookId: 'book-id' });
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

    expect(mocks.bookCopyFind).toHaveBeenCalledWith({ OwnerId: 'user-id' });
    expect(copiesQuery.populate).toHaveBeenCalledWith({
      path: 'bookId',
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
