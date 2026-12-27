import { beforeEach, describe, expect, it, vi } from 'vitest';

const mocks = vi.hoisted(() => ({
  isValidObjectId: vi.fn(),
  categoryFindById: vi.fn(),
  genreFindById: vi.fn(),
  bookCreate: vi.fn(),
  bookFindById: vi.fn(),
  bookFindOne: vi.fn(),
  bookFind: vi.fn(),
  bookCopyFind: vi.fn(),
  userFind: vi.fn(),
}));

vi.mock('mongoose', () => ({
  default: {
    isValidObjectId: mocks.isValidObjectId,
  },
}));

vi.mock('../../src/models/Book.js', () => ({
  default: {
    create: mocks.bookCreate,
    findById: mocks.bookFindById,
    findOne: mocks.bookFindOne,
    find: mocks.bookFind,
  },
}));

vi.mock('../../src/models/BookCopy.js', () => ({
  default: {
    find: mocks.bookCopyFind,
  },
}));

vi.mock('../../src/models/User.js', () => ({
  default: {
    find: mocks.userFind,
  },
}));

vi.mock('../../src/models/Category.js', () => ({
  default: { findById: mocks.categoryFindById },
}));

vi.mock('../../src/models/Genre.js', () => ({
  default: { findById: mocks.genreFindById },
}));

const {
  createBook,
  getBookById,
  getBookMapLocations,
  getBooks,
} = await import('../../src/modules/books/books.service.js');

describe('books service', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('creates a book after validating category and genre', async () => {
    mocks.isValidObjectId.mockReturnValue(true);
    mocks.categoryFindById.mockResolvedValue({ _id: 'category-id' });
    mocks.genreFindById.mockResolvedValue({ _id: 'genre-id' });
    mocks.bookCreate.mockResolvedValue({ _id: 'book-id' });

    const populate = vi.fn().mockResolvedValue({
      _id: 'book-id',
      title: 'Clean Code',
      category: { _id: 'category-id' },
      genre: { _id: 'genre-id' },
    });
    mocks.bookFindById.mockReturnValue({ populate });

    const bookData = {
      title: 'Clean Code',
      author: 'Robert C. Martin',
      category: '507f1f77bcf86cd799439011',
      genre: '507f191e810c19729de860ea',
    };

    const result = await createBook(bookData);

    expect(mocks.categoryFindById).toHaveBeenCalledWith(bookData.category);
    expect(mocks.genreFindById).toHaveBeenCalledWith(bookData.genre);
    expect(mocks.bookCreate).toHaveBeenCalledWith(bookData);
    expect(populate).toHaveBeenCalledWith('category genre');
    expect(result.title).toBe('Clean Code');
  });

  it('rejects invalid category IDs', async () => {
    mocks.isValidObjectId.mockReturnValueOnce(false);

    await expect(createBook({
      category: 'invalid',
      genre: '507f191e810c19729de860ea',
    })).rejects.toThrow('Valid category is required.');
  });

  it('rejects missing categories', async () => {
    mocks.isValidObjectId.mockReturnValue(true);
    mocks.categoryFindById.mockResolvedValue(null);
    mocks.genreFindById.mockResolvedValue({ _id: 'genre-id' });

    await expect(createBook({
      category: '507f1f77bcf86cd799439011',
      genre: '507f191e810c19729de860ea',
    })).rejects.toThrow('Category not found.');
  });

  it('builds escaped search and exact title/author filters', async () => {
    const populate = vi.fn().mockResolvedValue([]);
    mocks.bookFind.mockReturnValue({ populate });

    await getBooks({
      search: 'C++ .*',
      title: 'Clean Code',
      author: 'Robert C. Martin',
    });

    expect(mocks.bookFind).toHaveBeenCalledWith({
      isDeleted: false,
      title: expect.any(RegExp),
      author: expect.any(RegExp),
    });

    const query = mocks.bookFind.mock.calls[0][0];
    expect(query.title.source).toBe('^Clean Code$');
    expect(query.author.source).toBe('^Robert C\\. Martin$');
    expect(populate).toHaveBeenCalledWith('category genre');
  });

  it('includes grouped copy statuses and pickup locations without lender names', async () => {
    const book = {
      _id: 'book-id',
      title: 'Clean Code',
      toObject: () => ({ _id: 'book-id', title: 'Clean Code' }),
    };
    const populateBooks = vi.fn().mockResolvedValue([book]);
    mocks.bookFind.mockReturnValue({ populate: populateBooks });
    const copyQuery = {
      select: vi.fn().mockReturnThis(),
      populate: vi.fn().mockReturnThis(),
      lean: vi.fn().mockResolvedValue([
        {
          bookId: { toString: () => 'book-id' },
          availabilityStatus: 'available',
          OwnerId: {
            _id: { toString: () => 'lender-id' },
            fullName: 'Lender',
            city: 'Haifa',
            address: { street: 'Main St', houseNumber: '10' },
          },
        },
        {
          bookId: { toString: () => 'book-id' },
          availabilityStatus: 'borrowed',
          OwnerId: {
            _id: { toString: () => 'lender-id' },
            fullName: 'Lender',
            city: 'Haifa',
            address: { street: 'Main St', houseNumber: '10' },
          },
        },
      ]),
    };
    mocks.bookCopyFind.mockReturnValue(copyQuery);

    const result = await getBooks({ includeCopies: true });

    expect(mocks.bookCopyFind).toHaveBeenCalledWith({
      bookId: { $in: ['book-id'] },
    });
    expect(copyQuery.select).toHaveBeenCalledWith(
      'bookId availabilityStatus OwnerId',
    );
    expect(copyQuery.populate).toHaveBeenCalledWith(
      'OwnerId',
      'fullName city address.street address.houseNumber',
    );
    expect(result[0].copySummary).toEqual({
      totalCopies: 2,
      statusCounts: { available: 1, borrowed: 1 },
      locations: [
        {
          city: 'Haifa',
          address: { street: 'Main St', houseNumber: '10' },
          copyCount: 2,
          statusCounts: { available: 1, borrowed: 1 },
          lenders: [
            {
              fullName: 'Lender',
              copyCount: 2,
              statusCounts: { available: 1, borrowed: 1 },
            },
          ],
        },
      ],
    });
  });

  it('groups matching available copies by owner, even when coordinates overlap', async () => {
    const bookAlpha = {
      _id: 'book-alpha',
      title: 'Alpha',
      author: 'Writer A',
      createdAt: new Date('2026-01-01T00:00:00Z'),
    };
    const bookBeta = {
      _id: 'book-beta',
      title: 'Beta',
      author: 'Writer B',
      createdAt: new Date('2026-02-01T00:00:00Z'),
    };
    const booksQuery = {
      select: vi.fn().mockReturnThis(),
      lean: vi.fn().mockResolvedValue([bookBeta, bookAlpha]),
    };
    mocks.bookFind.mockReturnValue(booksQuery);

    const availableCopies = [
      { bookId: 'book-alpha', OwnerId: 'owner-a' },
      { bookId: 'book-alpha', OwnerId: 'owner-a' },
      { bookId: 'book-beta', OwnerId: 'owner-a' },
      { bookId: 'book-alpha', OwnerId: 'owner-b' },
      { bookId: 'book-alpha', OwnerId: 'owner-c' },
      { bookId: 'book-alpha', OwnerId: 'owner-d' },
    ];
    const copiesQuery = {
      select: vi.fn().mockReturnThis(),
      lean: vi.fn().mockResolvedValue(availableCopies),
    };
    mocks.bookCopyFind.mockReturnValue(copiesQuery);

    const ownerWithPickup = (id, longitude, latitude) => ({
      _id: id,
      fullName: `Public ${id}`,
      city: 'Haifa',
      address: { street: 'Herzl', houseNumber: '10' },
      pickupLocationGeocodedAt: new Date(),
      pickupLocation: {
        coordinates: {
          type: 'Point',
          coordinates: [longitude, latitude],
        },
      },
    });
    const ownersQuery = {
      select: vi.fn().mockReturnThis(),
      lean: vi.fn().mockResolvedValue([
        ownerWithPickup('owner-a', 34.998, 32.819),
        ownerWithPickup('owner-b', 34.998, 32.819),
        { _id: 'owner-c', pickupLocationGeocodedAt: new Date() },
        ownerWithPickup('owner-d', 34.998, 95),
      ]),
    };
    mocks.userFind.mockReturnValue(ownersQuery);

    const result = await getBookMapLocations({
      search: 'C++ .*',
      title: 'Alpha',
      author: 'Writer A',
      categories: ['category-a', 'category-b'],
      genres: 'genre-a',
      onlyAvailable: false,
      sortBy: 'title',
    });

    expect(mocks.bookFind).toHaveBeenCalledWith({
      $or: [
        { title: expect.any(RegExp) },
        { author: expect.any(RegExp) },
      ],
      title: /^Alpha$/i,
      author: /^Writer A$/i,
      category: { $in: ['category-a', 'category-b'] },
      genre: { $in: ['genre-a'] },
    });
    expect(mocks.bookFind.mock.calls[0][0].$or[0].title.source).toBe(
      'C\\+\\+ \\.\\*',
    );
    expect(mocks.bookCopyFind).toHaveBeenCalledWith({
      bookId: { $in: ['book-alpha', 'book-beta'] },
      availabilityStatus: 'available',
    });
    expect(mocks.bookCopyFind.mock.results[0].value.select).toHaveBeenCalledWith(
      'bookId OwnerId',
    );
    expect(mocks.userFind).toHaveBeenCalledWith({
      _id: { $in: ['owner-a', 'owner-b', 'owner-c', 'owner-d'] },
      isDeleted: false,
      city: { $type: 'string' },
      'address.street': { $type: 'string' },
      'address.houseNumber': { $type: 'string' },
      pickupLocationGeocodedAt: { $type: 'date' },
      'pickupLocation.coordinates.type': 'Point',
    });
    expect(ownersQuery.select).toHaveBeenCalledWith(
      'fullName city address pickupLocation +pickupLocationGeocodedAt',
    );
    expect(result).toEqual([
      {
        ownerId: 'owner-a',
        ownerName: 'Public owner-a',
        coordinates: { longitude: 34.998, latitude: 32.819 },
        books: [
          { bookId: 'book-alpha', title: 'Alpha', availableCopies: 2 },
          { bookId: 'book-beta', title: 'Beta', availableCopies: 1 },
        ],
      },
      {
        ownerId: 'owner-b',
        ownerName: 'Public owner-b',
        coordinates: { longitude: 34.998, latitude: 32.819 },
        books: [
          { bookId: 'book-alpha', title: 'Alpha', availableCopies: 1 },
        ],
      },
    ]);
    expect(result[0]).not.toHaveProperty('email');
    expect(result[0]).not.toHaveProperty('address');
  });

  it('returns no map locations when no books match the filters', async () => {
    mocks.bookFind.mockReturnValue({
      select: vi.fn().mockReturnThis(),
      lean: vi.fn().mockResolvedValue([]),
    });

    await expect(getBookMapLocations({ search: 'No matches' })).resolves.toEqual(
      [],
    );
    expect(mocks.bookCopyFind).not.toHaveBeenCalled();
    expect(mocks.userFind).not.toHaveBeenCalled();
  });

  it('returns null for an invalid book ID', async () => {
    mocks.isValidObjectId.mockReturnValue(false);

    await expect(getBookById('invalid')).resolves.toBeNull();
    expect(mocks.bookFindById).not.toHaveBeenCalled();
  });

  it('finds a valid book ID and populates category and genre', async () => {
    mocks.isValidObjectId.mockReturnValue(true);
    const populate = vi.fn().mockResolvedValue({ _id: 'book-id' });
    mocks.bookFindOne.mockReturnValue({ populate });

    await getBookById('507f1f77bcf86cd799439011');

    expect(mocks.bookFindOne).toHaveBeenCalledWith({
      _id: '507f1f77bcf86cd799439011',
      isDeleted: false,
    });
    expect(populate).toHaveBeenCalledWith('category genre');
  });
});
