import { beforeEach, describe, expect, it, vi } from 'vitest';

const serviceMocks = vi.hoisted(() => ({
  createBookCopy: vi.fn(),
  deleteBookCopy: vi.fn(),
  getBookCopies: vi.fn(),
  getBooksByOwner: vi.fn(),
}));

vi.mock('../../src/modules/bookCopies/bookCopies.service.js', () => serviceMocks);

const {
  createBookCopyHandler,
  deleteBookCopyHandler,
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

  it('deletes the copy using the authenticated user id', async () => {
    const request = {
      params: { id: 'copy-id' },
      user: { userId: 'authenticated-user-id' },
    };
    const response = {
      status: vi.fn().mockReturnThis(),
      end: vi.fn().mockReturnThis(),
      json: vi.fn().mockReturnThis(),
    };
    serviceMocks.deleteBookCopy.mockResolvedValue();

    await deleteBookCopyHandler(request, response);

    expect(serviceMocks.deleteBookCopy).toHaveBeenCalledWith(
      'authenticated-user-id',
      'copy-id',
    );
    expect(response.status).toHaveBeenCalledWith(204);
    expect(response.end).toHaveBeenCalled();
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

  it('includes the underlying error only when API error debugging is enabled', async () => {
    const previousDebugSetting = process.env.DEBUG_API_ERRORS;
    const errorLog = vi.spyOn(console, 'error').mockImplementation(() => {});
    const request = { user: { userId: 'authenticated-user-id' } };
    const response = createResponse();
    serviceMocks.getBooksByOwner.mockRejectedValue(new Error('query failed'));
    process.env.DEBUG_API_ERRORS = 'true';

    try {
      await getBooksByOwnerHandler(request, response);

      expect(response.status).toHaveBeenCalledWith(500);
      expect(response.json).toHaveBeenCalledWith({
        message: 'Failed to fetch owned book copies.',
        details: 'query failed',
      });
    } finally {
      if (previousDebugSetting === undefined) {
        delete process.env.DEBUG_API_ERRORS;
      } else {
        process.env.DEBUG_API_ERRORS = previousDebugSetting;
      }
      errorLog.mockRestore();
    }
  });
});
