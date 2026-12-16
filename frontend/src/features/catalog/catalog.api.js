import { API_BASE_URL } from '../../services/api';

export async function getBooksHandler() {
    console.log('API_BASE_URL', API_BASE_URL);
  const response = await fetch(`${API_BASE_URL}/api/books`, {
    method: 'GET',
    headers: {
      'Content-Type': 'application/json',
    },
  });

  const data = await response.json().catch(() => null);

  if (!response.ok) {
    throw new Error(data?.message || 'Failed to fetch books.');
  }

  return data;
}