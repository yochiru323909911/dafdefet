import { readFile } from 'node:fs/promises';
import { basename, resolve } from 'node:path';
import { describe, expect, it } from 'vitest';
import {
  deleteBookCover,
  saveBookCover,
} from '../../src/services/imageStorage.service.js';

describe('book cover storage', () => {
  it('stores a valid PNG in the public book covers directory', async () => {
    const buffer = Buffer.from(
      'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMCAO+/r3sAAAAASUVORK5CYII=',
      'base64',
    );
    const imageUrl = await saveBookCover({ mimetype: 'image/png', buffer });

    try {
      const savedImage = await readFile(resolve(
        process.cwd(),
        'uploads',
        'book-covers',
        basename(imageUrl),
      ));

      expect(imageUrl).toMatch(/^\/uploads\/book-covers\/[a-f0-9-]+\.png$/);
      expect(savedImage).toEqual(buffer);
    } finally {
      await deleteBookCover(imageUrl);
    }
  });

  it('rejects invalid image content', async () => {
    await expect(saveBookCover({
      mimetype: 'image/png',
      buffer: Buffer.from('not an image'),
    })).rejects.toMatchObject({ status: 400 });
  });
});
