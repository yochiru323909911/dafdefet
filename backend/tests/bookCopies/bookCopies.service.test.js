import { beforeEach, describe, expect, it, vi } from 'vitest';

const mocks = vi.hoisted(() => ({
  isValidObjectId: vi.fn(),
  bookFindById: vi.fn(),
  bookCopyCreate: vi.fn(),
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
  },
}));

const { createBookCopy } = await import(
  '../../src/modules/bookCopies/bookCopies.service.js'
);

describe('book copies service', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mocks.isValidObjectId.mockReturnValue(true);
    mocks.bookFindById.mockReturnValue({
      lean: vi.fn().mockResolvedValue({ _id: 'book-id' }),
    });
    mocks.bookCopyCreate.mockResolvedValue({ _id: 'copy-id' });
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
  });

  it('rejects a copy without a valid owner', async () => {
    mocks.isValidObjectId.mockReturnValueOnce(true).mockReturnValueOnce(false);

    await expect(createBookCopy('book-id')).rejects.toThrow(
      'Valid owner is required.',
    );
    expect(mocks.bookFindById).not.toHaveBeenCalled();
    expect(mocks.bookCopyCreate).not.toHaveBeenCalled();
  });
});
