import { beforeEach, describe, expect, it, vi } from 'vitest';

const serviceMocks = vi.hoisted(() => ({
  createBookCopy: vi.fn(),
  getBookCopies: vi.fn(),
  getBooksByOwner: vi.fn(),
}));

vi.mock('../../src/modules/bookCopies/bookCopies.service.js', () => serviceMocks);

const {
  createBookCopyHandler,
  getBookCopiesHandler,
  getBooksByOwnerHandler,
} = await import(
  '../../src/modules/bookCopies/bookCopies.controller.js'
);

function createResponse() {
  return {
    status: vi.fn().mockReturnThis(),
    json: vi.fn().mockReturnThis(),
  };
}

describe('book copies controller', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('uses the authenticated user as the copy owner', async () => {
    const request = {
      body: {
        bookId: 'book-id',
        condition: 'good',
        ownerId: 'untrusted-owner-id',
      },
      user: { userId: 'authenticated-user-id' },
    };
    const response = createResponse();
    const copy = { _id: 'copy-id' };
    serviceMocks.createBookCopy.mockResolvedValue(copy);

    await createBookCopyHandler(request, response);

    expect(serviceMocks.createBookCopy).toHaveBeenCalledWith('book-id', {
      condition: 'good',
      ownerId: 'authenticated-user-id',
    });
    expect(response.status).toHaveBeenCalledWith(201);
    expect(response.json).toHaveBeenCalledWith(copy);
  });

  it('does not create a copy when the owner has no verified pickup location', async () => {
    const request = {
      body: { bookId: 'book-id', condition: 'good' },
      user: { userId: 'authenticated-user-id' },
    };
    const response = createResponse();
    serviceMocks.createBookCopy.mockRejectedValue(
      new Error('A verified pickup location is required before offering a book.'),
    );

    await createBookCopyHandler(request, response);

    expect(response.status).toHaveBeenCalledWith(400);
    expect(response.json).toHaveBeenCalledWith({
      message: 'A verified pickup location is required before offering a book.',
    });
  });

  it('fetches copies for the book id in the query string', async () => {
    const request = { query: { bookId: 'book-id' } };
    const response = createResponse();
    const copies = [{ _id: 'copy-id' }];
    serviceMocks.getBookCopies.mockResolvedValue(copies);

    await getBookCopiesHandler(request, response);

    expect(serviceMocks.getBookCopies).toHaveBeenCalledWith('book-id');
    expect(response.status).toHaveBeenCalledWith(200);
    expect(response.json).toHaveBeenCalledWith(copies);
  });

  it('fetches the authenticated user copies without accepting a user id', async () => {
    const request = {
      params: { userId: 'untrusted-user-id' },
      user: { userId: 'authenticated-user-id' },
    };
    const response = createResponse();
    const copies = [{ _id: 'copy-id' }];
    serviceMocks.getBooksByOwner.mockResolvedValue(copies);

    await getBooksByOwnerHandler(request, response);

    expect(serviceMocks.getBooksByOwner).toHaveBeenCalledWith(
      'authenticated-user-id',
    );
    expect(response.status).toHaveBeenCalledWith(200);
    expect(response.json).toHaveBeenCalledWith(copies);
  });
});
