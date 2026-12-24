import { describe, expect, it } from 'vitest';
import {
  bookIdParamsSchema,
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

  it('rejects an invalid book ID parameter', () => {
    const { error } = bookIdParamsSchema.validate({ id: 'not-an-id' });

    expect(error).toBeDefined();
  });
});
