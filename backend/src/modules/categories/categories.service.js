import Category from '../../models/Category.js';

async function getCategories() {
  return Category.find().lean();
}

export { getCategories };
