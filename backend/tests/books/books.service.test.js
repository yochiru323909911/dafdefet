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

vi.mock('../../src/models/Category.js', () => ({
  default: { findById: mocks.categoryFindById },
}));

vi.mock('../../src/models/Genre.js', () => ({
  default: { findById: mocks.genreFindById },
}));

const {
  createBook,
  getBookById,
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
