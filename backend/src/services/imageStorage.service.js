import { randomUUID } from 'node:crypto';
import { mkdir, unlink, writeFile } from 'node:fs/promises';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const serviceDirectory = dirname(fileURLToPath(import.meta.url));
const bookCoversDirectory = resolve(serviceDirectory, '../../uploads/book-covers');
const imageFormats = {
  'image/jpeg': {
    extension: 'jpg',
    matches: (buffer) => buffer[0] === 0xff && buffer[1] === 0xd8 && buffer[2] === 0xff,
  },
  'image/png': {
    extension: 'png',
    matches: (buffer) => buffer.subarray(0, 8).equals(
      Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]),
    ),
  },
  'image/webp': {
    extension: 'webp',
    matches: (buffer) => (
      buffer.toString('ascii', 0, 4) === 'RIFF'
      && buffer.toString('ascii', 8, 12) === 'WEBP'
    ),
  },
};

function invalidImageError() {
  const error = new Error('קובץ התמונה אינו תקין. אפשר להעלות JPG, PNG או WebP.');
  error.status = 400;
  return error;
}

async function saveBookCover(file) {
  const format = imageFormats[file.mimetype];
  if (!format || !format.matches(file.buffer)) {
    throw invalidImageError();
  }

  await mkdir(bookCoversDirectory, { recursive: true });
  const filename = `${randomUUID()}.${format.extension}`;
  await writeFile(join(bookCoversDirectory, filename), file.buffer, { flag: 'wx' });
  return `/uploads/book-covers/${filename}`;
}

async function deleteBookCover(imageUrl) {
  const filename = imageUrl.split('/').pop();
  if (!filename) return;
  await unlink(join(bookCoversDirectory, filename));
}

export { saveBookCover, deleteBookCover };