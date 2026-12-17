import Genre from '../../models/Genre.js';

async function getGenres() {
  return Genre.find().lean();
}

export { getGenres };
