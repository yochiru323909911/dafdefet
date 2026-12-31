
import { API_BASE_URL, getAuthHeaders } from '../../services/api';

export async function getBooksHandler({ includeCopies = false } = {}) {
  const params = new URLSearchParams();
  if (includeCopies) {
    params.set('includeCopies', 'true');
  }

  const query = params.toString();
  const response = await fetch(`${API_BASE_URL}/api/books${query ? `?${query}` : ''}`, {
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

export async function getBookMapLocations({
  search = '',
  categories = [],
  genres = [],
  onlyAvailable = false,
  sortBy = 'title',
} = {}, { signal } = {}) {
  const params = new URLSearchParams();
  if (search.trim()) {
    params.set('search', search.trim());
  }
  categories.forEach((categoryId) => params.append('categories', categoryId));
  genres.forEach((genreId) => params.append('genres', genreId));
  params.set('onlyAvailable', String(onlyAvailable));
  params.set('sortBy', sortBy);

  const response = await fetch(
    `${API_BASE_URL}/api/books/map?${params.toString()}`,
    {
      method: 'GET',
      headers: {
        'Content-Type': 'application/json',
      },
      signal,
    },
  );
  const data = await response.json().catch(() => null);

  if (!response.ok) {
    throw new Error(data?.message || 'Failed to fetch book map locations.');
  }
  if (!Array.isArray(data?.locations) || data.locations.some((location) => {
    const longitude = location?.coordinates?.longitude;
    const latitude = location?.coordinates?.latitude;
    return (
      typeof location?.ownerId !== 'string'
      || !Number.isFinite(longitude)
      || !Number.isFinite(latitude)
      || longitude < -180
      || longitude > 180
      || latitude < -90
      || latitude > 90
      || !Array.isArray(location.books)
    );
  })) {
    throw new Error('Invalid book map response.');
  }

  return data.locations;
}

export async function findExistingBook(title, author = '') {
  const params = new URLSearchParams({ title });
  if (author) {
    params.set('author', author);
  }

  const response = await fetch(`${API_BASE_URL}/api/books?${params.toString()}`, {
    method: 'GET',
    headers: {
      'Content-Type': 'application/json',
    },
  });

  const data = await response.json().catch(() => null);
  if (!response.ok) {
    throw new Error(data?.message || 'Failed to search books.');
  }

  return data[0] || null;
}

export async function getBookById(bookId) {
  const response = await fetch(`${API_BASE_URL}/api/books/${bookId}`, {
    method: 'GET',
    headers: {
      'Content-Type': 'application/json',
    },
  });

  const data = await response.json().catch(() => null);
  if (!response.ok) {
    throw new Error(data?.message || 'Failed to fetch book.');
  }
  return data;
}

export async function searchBooks(searchTerm) {
  const params = new URLSearchParams({ search: searchTerm });
  const response = await fetch(`${API_BASE_URL}/api/books?${params.toString()}`, {
    method: 'GET',
    headers: {
      'Content-Type': 'application/json',
    },
  });

  const data = await response.json().catch(() => null);
  if (!response.ok) {
    throw new Error(data?.message || 'Failed to search books.');
  }

  return data;
}

export async function searchGoogleBooks(searchTerm, { signal } = {}) {
  const term = searchTerm.trim();

  if (!term) {
    return [];
  }

  const params = new URLSearchParams({
    search: term,
  });

  const response = await fetch(
    `${API_BASE_URL}/api/books/google-search?${params.toString()}`,
    {
      method: 'GET',
      headers: {
        'Content-Type': 'application/json',
      },
      signal,
    },
  );

  const data = await response.json().catch(() => null);

  if (!response.ok) {
    throw new Error(
      data?.message || 'חיפוש הספרים ב-Google Books נכשל.',
    );
  }

  return data;
}

export async function getCategories() {
  const response = await fetch(`${API_BASE_URL}/api/categories`);
  const data = await response.json().catch(() => null);
  if (!response.ok) {
    throw new Error(data?.message || 'Failed to fetch categories.');
  }
  return data;
}

export async function getGenres() {
  const response = await fetch(`${API_BASE_URL}/api/genres`);
  const data = await response.json().catch(() => null);
  if (!response.ok) {
    throw new Error(data?.message || 'Failed to fetch genres.');
  }
  return data;
}

export async function getBookCopies(bookId) {
  const params = new URLSearchParams({ bookId });
  const response = await fetch(`${API_BASE_URL}/api/copies?${params.toString()}`, {
    method: 'GET',
    headers: {
      'Content-Type': 'application/json',
    },
  });
  const data = await response.json().catch(() => null);
  if (!response.ok) {
    throw new Error(data?.message || 'Failed to fetch book copies.');
  }
  return data;
}

export async function createLoanRequest(bookCopyId) {
  const response = await fetch(`${API_BASE_URL}/api/loan-request`, {
    method: 'POST',
    headers: getAuthHeaders({
      'Content-Type': 'application/json',
    }),
    body: JSON.stringify({ bookCopyId }),
  });
  const data = await response.json().catch(() => null);

  if (!response.ok) {
    throw new Error(data?.message || 'יצירת בקשת ההשאלה נכשלה.');
  }

  return data;
}

export async function addToWaitList(bookCopyId) {
  const response = await fetch(`${API_BASE_URL}/api/waitList`, {
    method: 'POST',
    headers: getAuthHeaders({
      'Content-Type': 'application/json',
    }),
    body: JSON.stringify({ bookCopyId }),
  });
  const data = await response.json().catch(() => null);

  if (!response.ok) {
    throw new Error(data?.message || 'ההרשמה להתראה נכשלה.');
  }

  return data;
}

export async function getMyLoanRequests() {
  const response = await fetch(`${API_BASE_URL}/api/loan-request/my`, {
    method: 'GET',
    headers: getAuthHeaders(),
  });
  const data = await response.json().catch(() => null);

  if (!response.ok) {
    throw new Error(data?.message || 'טעינת בקשות ההשאלה נכשלה.');
  }

  return data;
}

export async function getMyWaitList() {
  const response = await fetch(`${API_BASE_URL}/api/waitList/my`, {
    method: 'GET',
    headers: getAuthHeaders(),
  });
  const data = await response.json().catch(() => null);

  if (!response.ok) {
    throw new Error(data?.message || 'טעינת רשימת ההמתנה נכשלה.');
  }

  return data;
}

export async function cancelLoanRequest(loanRequestId) {
  const response = await fetch(`${API_BASE_URL}/api/loan-request/${loanRequestId}/cancel`, {
    method: 'PATCH',
    headers: getAuthHeaders({
      'Content-Type': 'application/json',
    }),
    body: JSON.stringify({ loanRequestId }),
  });
  const data = await response.json().catch(() => null);
  if (!response.ok) {
    throw new Error(data?.message || 'ביטול הבקשה נכשל');
  }

  return data;
}

export async function cancelLoan(loanId) {
  const response = await fetch(`${API_BASE_URL}/api/loan/${loanId}/cancel`, {
    method: 'PATCH',
    headers: getAuthHeaders({
      'Content-Type': 'application/json',
    }),
    body: JSON.stringify({ loanId }),
  });
  const data = await response.json().catch(() => null);
  if (!response.ok) {
    throw new Error(data?.message || 'ביטול האיסוף נכשל');
  }

  return data;
}