export const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || '';

export function getAuthHeaders(headers = {}) {
  const token = localStorage.getItem('token');
  if (!token) {
    throw new Error('יש להתחבר כדי להוסיף ספר.');
  }

  return {
    ...headers,
    Authorization: `Bearer ${token}`,
  };
}