import { getCategories } from './categories.service.js';

async function getCategoriesHandler(request, response) {
  try {
    const categories = await getCategories();
    return response.status(200).json(categories);
  } catch (error) {
    console.error('Failed to fetch categories:', error);
    return response.status(500).json({ message: 'Failed to fetch categories.' });
  }
}

export { getCategoriesHandler };
