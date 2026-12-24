import { describe, expect, it } from 'vitest';
import {
  bookCopyIdParamsSchema,
  bookCopyQuerySchema,
  createBookCopySchema,
} from '../../src/modules/bookCopies/bookCopies.validation.js';

describe('book copies validation', () => {
  it('requires a valid book id when creating a copy', () => {
    const { error } = createBookCopySchema.validate({
      bookId: 'not-an-id',
      condition: 'good',
    });

    expect(error).toBeDefined();
  });

  it('accepts a valid book id when filtering copies', () => {
    const { error } = bookCopyQuerySchema.validate({
      bookId: '507f1f77bcf86cd799439011',
    });

    expect(error).toBeUndefined();
  });

  it('rejects a missing book id when filtering copies', () => {
    const { error } = bookCopyQuerySchema.validate({});

    expect(error).toBeDefined();
  });

  it('requires a valid id when deleting a copy', () => {
    expect(bookCopyIdParamsSchema.validate({ id: 'invalid-id' }).error).toBeDefined();
    expect(bookCopyIdParamsSchema.validate({
      id: '507f1f77bcf86cd799439011',
    }).error).toBeUndefined();
  });
});
