import { getGenres } from './genres.service.js';

async function getGenresHandler(request, response) {
  try {
    const genres = await getGenres();
    return response.status(200).json(genres);
  } catch (error) {
    console.error('Failed to fetch genres:', error);
    return response.status(500).json({ message: 'Failed to fetch genres.' });
  }
}

export { getGenresHandler };
