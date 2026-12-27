import { API_BASE_URL, getAuthHeaders } from '../../services/api';

export async function createBook(book, coverFile) {
  const body = coverFile ? new FormData() : JSON.stringify(book);
  if (coverFile) {
    Object.entries(book).forEach(([key, value]) => body.append(key, value));
    body.append('cover', coverFile);
  }

  const response = await fetch(`${API_BASE_URL}/api/books`, {
    method: 'POST',
    headers: getAuthHeaders(coverFile ? {} : {
      'Content-Type': 'application/json',
    }),
    body,
  });

  const data = await response.json().catch(() => null);

  if (!response.ok) {
    throw new Error(data?.message || 'Failed to create book.');
  }

  return data;
}

export async function createBookCopy(bookId, condition = 'good') {
  const response = await fetch(`${API_BASE_URL}/api/copies`, {
    method: 'POST',
    headers: getAuthHeaders({
      'Content-Type': 'application/json',
    }),
    body: JSON.stringify({ bookId, condition }),
  });
  const data = await response.json().catch(() => null);

  if (!response.ok) {
    throw new Error(data?.message || 'Failed to create book copy.');
  }

  return data;
};  

export async function getMyBooks() {
  const response = await fetch(`${API_BASE_URL}/api/copies/mine`, {
    method: 'GET',
    headers: getAuthHeaders(),
  });

  const data = await response.json().catch(() => null);

  if (!response.ok) {
    throw new Error(data?.message || 'Failed to fetch your book copies.');
  }

  return data;
}

export async function deleteBookCopy(copyId) {
  const response = await fetch(`${API_BASE_URL}/api/copies/${copyId}`, {
    method: 'DELETE',
    headers: getAuthHeaders(),
  });

  const data = await response.json().catch(() => null);
  if (!response.ok) {
    throw new Error(data?.message || 'מחיקת העותק נכשלה.');
  }
}