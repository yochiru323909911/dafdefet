import { beforeEach, describe, expect, it, vi } from 'vitest';

const serviceMocks = vi.hoisted(() => ({
  createBook: vi.fn(),
  getBookById: vi.fn(),
  getBookMapLocations: vi.fn(),
  getBooks: vi.fn(),
}));

vi.mock('../../src/modules/books/books.service.js', () => serviceMocks);

const {
  createBookHandler,
  getBookByIdHandler,
  getBookMapHandler,
  getBooksHandler,
} = await import('../../src/modules/books/books.controller.js');

function createResponse() {
  return {
    status: vi.fn().mockReturnThis(),
    json: vi.fn().mockReturnThis(),
  };
}

describe('books controller', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('creates a book and returns status 201', async () => {
    const request = {
      body: {
        title: '  Clean Code ',
        category: '507f1f77bcf86cd799439011',
        genre: '507f191e810c19729de860ea',
      },
    };
    const response = createResponse();
    const book = { _id: 'book-id', title: 'Clean Code' };
    serviceMocks.createBook.mockResolvedValue(book);

    await createBookHandler(request, response);

    expect(serviceMocks.createBook).toHaveBeenCalledWith({
      title: 'Clean Code',
      category: request.body.category,
      genre: request.body.genre,
    });
    expect(response.status).toHaveBeenCalledWith(201);
    expect(response.json).toHaveBeenCalledWith(book);
  });

  it('rejects a missing title', async () => {
    const request = { body: { category: 'category-id', genre: 'genre-id' } };
    const response = createResponse();

    await createBookHandler(request, response);

    expect(response.status).toHaveBeenCalledWith(400);
    expect(response.json).toHaveBeenCalledWith({
      message: 'Book title is required.',
    });
    expect(serviceMocks.createBook).not.toHaveBeenCalled();
  });

  it('gets books with the query filters', async () => {
    const request = { query: { search: 'clean' } };
    const response = createResponse();
    const books = [{ title: 'Clean Code' }];
    serviceMocks.getBooks.mockResolvedValue(books);

    await getBooksHandler(request, response);

    expect(serviceMocks.getBooks).toHaveBeenCalledWith(request.query);
    expect(response.status).toHaveBeenCalledWith(200);
    expect(response.json).toHaveBeenCalledWith(books);
  });

  it('returns map locations with only the service output', async () => {
    const request = { query: { search: 'clean' } };
    const response = createResponse();
    const locations = [{ ownerId: 'owner-id', books: [] }];
    serviceMocks.getBookMapLocations.mockResolvedValue(locations);

    await getBookMapHandler(request, response);

    expect(serviceMocks.getBookMapLocations).toHaveBeenCalledWith(request.query);
    expect(response.status).toHaveBeenCalledWith(200);
    expect(response.json).toHaveBeenCalledWith({ locations });
  });

  it('returns 404 when a book is not found', async () => {
    const request = { params: { id: '507f1f77bcf86cd799439011' } };
    const response = createResponse();
    serviceMocks.getBookById.mockResolvedValue(null);

    await getBookByIdHandler(request, response);

    expect(response.status).toHaveBeenCalledWith(404);
    expect(response.json).toHaveBeenCalledWith({ message: 'Book not found.' });
  });

  it('returns a book by ID', async () => {
    const request = { params: { id: '507f1f77bcf86cd799439011' } };
    const response = createResponse();
    const book = { _id: request.params.id, title: 'Clean Code' };
    serviceMocks.getBookById.mockResolvedValue(book);

    await getBookByIdHandler(request, response);

    expect(serviceMocks.getBookById).toHaveBeenCalledWith(request.params.id);
    expect(response.status).toHaveBeenCalledWith(200);
    expect(response.json).toHaveBeenCalledWith(book);
  });
});
