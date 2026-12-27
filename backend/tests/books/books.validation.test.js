import { describe, expect, it } from 'vitest';
import {
  bookIdParamsSchema,
  bookMapQuerySchema,
  createBookSchema,
  getBooksQuerySchema,
} from '../../src/modules/books/books.validation.js';

describe('books validation', () => {
  it('accepts a valid create-book payload', () => {
    const payload = {
      title: '  Clean Code  ',
      author: '  Robert C. Martin ',
      imageUrl: 'https://example.com/clean-code.jpg',
      category: '507f1f77bcf86cd799439011',
      genre: '507f191e810c19729de860ea',
    };

    const { error, value } = createBookSchema.validate(payload);

    expect(error).toBeUndefined();
    expect(value.title).toBe('Clean Code');
    expect(value.author).toBe('Robert C. Martin');
    expect(value.imageUrl).toBe('https://example.com/clean-code.jpg');
  });

  it('accepts a create-book payload without an image URL', () => {
    const { error } = createBookSchema.validate({
      title: 'Clean Code',
      author: 'Robert C. Martin',
      category: '507f1f77bcf86cd799439011',
      genre: '507f191e810c19729de860ea',
    });

    expect(error).toBeUndefined();
  });

  it('rejects invalid image URLs', () => {
    const { error } = createBookSchema.validate({
      title: 'Clean Code',
      author: 'Robert C. Martin',
      imageUrl: 'not-a-url',
      category: '507f1f77bcf86cd799439011',
      genre: '507f191e810c19729de860ea',
    });

    expect(error).toBeDefined();
  });

  it('rejects a create-book payload with missing required fields', () => {
    const { error } = createBookSchema.validate({});

    expect(error).toBeDefined();
  });

  it('rejects invalid category and genre object IDs', () => {
    const { error } = createBookSchema.validate({
      title: 'Clean Code',
      author: 'Robert C. Martin',
      category: 'invalid',
      genre: 'invalid',
    });

    expect(error).toBeDefined();
  });

  it('accepts supported books query filters', () => {
    const { error, value } = getBooksQuerySchema.validate({
      search: ' clean ',
      title: 'Clean Code',
      author: 'Robert C. Martin',
      includeCopies: 'true',
    });

    expect(error).toBeUndefined();
    expect(value.search).toBe('clean');
    expect(value.includeCopies).toBe(true);
  });

  it('accepts catalog filters for book map queries', () => {
    const categoryId = '507f1f77bcf86cd799439011';
    const genreId = '507f191e810c19729de860ea';
    const { error, value } = bookMapQuerySchema.validate({
      search: 'clean',
      categories: [categoryId, genreId],
      genres: genreId,
      onlyAvailable: 'true',
      sortBy: 'latest',
    });

    expect(error).toBeUndefined();
    expect(value.categories).toEqual([categoryId, genreId]);
    expect(value.genres).toEqual([genreId]);
    expect(value.onlyAvailable).toBe(true);
    expect(value.sortBy).toBe('latest');
  });

  it('rejects invalid IDs and unsupported map query parameters', () => {
    expect(bookMapQuerySchema.validate({
      categories: ['not-an-object-id'],
    }).error).toBeDefined();
    expect(bookMapQuerySchema.validate({
      unexpected: 'value',
    }).error).toBeDefined();
  });

  it('rejects an invalid book ID parameter', () => {
    const { error } = bookIdParamsSchema.validate({ id: 'not-an-id' });

    expect(error).toBeDefined();
  });
});
