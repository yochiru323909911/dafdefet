import { API_BASE_URL, getAuthHeaders } from '../../services/api';

export async function createBook(book) {
  const response = await fetch(`${API_BASE_URL}/api/books`, {
    method: 'POST',
    headers: getAuthHeaders({
      'Content-Type': 'application/json',
    }),
    body: JSON.stringify(book),
  });

  const data = await response.json().catch(() => null);

  if (!response.ok) {
    throw new Error(data?.message || 'Failed to create book.');
  }

  return data;
}

export async function createBookCopy(bookId, condition = 'good') {
  const response = await fetch(`${API_BASE_URL}/api/books/${bookId}/copies`, {
    method: 'POST',
    headers: getAuthHeaders({
      'Content-Type': 'application/json',
    }),
    body: JSON.stringify({ condition }),
  });
  const data = await response.json().catch(() => null);

  if (!response.ok) {
    throw new Error(data?.message || 'Failed to create book copy.');
  }

  return data;
};  