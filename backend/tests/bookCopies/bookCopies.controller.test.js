import { beforeEach, describe, expect, it, vi } from 'vitest';

const serviceMocks = vi.hoisted(() => ({
  createBookCopy: vi.fn(),
  getBookCopies: vi.fn(),
}));

vi.mock('../../src/modules/bookCopies/bookCopies.service.js', () => serviceMocks);

const { createBookCopyHandler } = await import(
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
      params: { id: 'book-id' },
      body: { condition: 'good', ownerId: 'untrusted-owner-id' },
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
});
