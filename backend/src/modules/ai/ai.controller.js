import { searchBooksByAI } from "./ai.service.js";

export const searchBooks = async (req, res, next) => {
  try {
    const { query } = req.body;

    if (typeof query !== 'string' || !query.trim()) {
      return res.status(400).json({
        message: 'Search query is required.',
      });
    }

    const books = await searchBooksByAI(query.trim());

    return res.status(200).json({
      success: true,
      data: books,
    });
  } catch (error) {
    next(error);
  }
};