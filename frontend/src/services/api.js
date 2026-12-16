const API_BASE_URL = 'http://127.0.0.1:3001';

export async function createBook(book) {
  const response = await fetch(`${API_BASE_URL}/api/books`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(book),
  });

  const data = await response.json().catch(() => null);

  if (!response.ok) {
    throw new Error(data?.message || 'Failed to create book.');
  }

  return data;
}