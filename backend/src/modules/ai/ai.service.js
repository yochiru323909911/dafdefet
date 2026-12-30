import openai from "../../config/openai.js";
import Category from "../../models/Category.js";
import Genre from "../../models/Genre.js";
import { getBooks } from "../books/books.service.js";
import { BOOK_CATEGORIES, BOOK_GENRES } from './ai.constants.js';


const searchCriteriaSchema = {
  type: 'object',
  properties: {
    title: {
      type: ['string', 'null'],
      description: 'Book title, if explicitly mentioned.',
    },
    author: {
      type: ['string', 'null'],
      description: 'Author name, if explicitly mentioned.',
    },
    genre: {
      type: ['string', 'null'],
      enum: [...BOOK_GENRES, null],
    },
    category: {
      type: ['string', 'null'],
      enum: [...BOOK_CATEGORIES, null],
    },
    minRating: {
      type: ['number', 'null'],
      minimum: 0,
      maximum: 5,
    },
    availableOnly: {
      type: 'boolean',
    },
  },
  required: [
    'title',
    'author',
    'genre',
    'category',
    'minRating',
    'availableOnly',
  ],
  additionalProperties: false,
};

export const parseBookSearch = async (userQuery) => {
  const response = await openai.responses.create({
    model: 'gpt-6-luna',

    instructions: `
      You are a search query parser for a shared book library.

      Your task is to extract book search criteria
      from the user's natural language request.

      Available book categories:
      ${BOOK_CATEGORIES.join(', ')}

      Available book genres:
      ${BOOK_GENRES.join(', ')}

      Rules:
      - Extract only information explicitly stated or clearly implied.
      - Do not invent book titles or author names.
      - Use only the available categories and genres.
      - If a category or genre does not match an available value,
        return null for that field.
      - If no minimum rating is requested, return null.
      - If the user requests only available books,
        set availableOnly to true.
      - Otherwise, set availableOnly to false.
      - Do not infer author nationality or gender.
      - Return only the requested structured data.
    `,

    input: userQuery,

    text: {
      format: {
        type: 'json_schema',
        name: 'book_search_criteria',
        strict: true,
        schema: searchCriteriaSchema,
      },
    },

    max_output_tokens: 200,
  });

  if (!response.output_text) {
    throw new Error('AI did not return search criteria.');
  }

  return JSON.parse(response.output_text);
};

export const resolveSearchCriteria = async (criteria) => {
  let categoryId = null;
  let genreId = null;

  if (criteria.category) {
    const category = await Category.findOne({
      name: criteria.category,
    }).select('_id');

    categoryId = category?._id || null;
  }

  if (criteria.genre) {
    const genre = await Genre.findOne({
      name: criteria.genre,
    }).select('_id');

    genreId = genre?._id || null;
  }

  return {
    title: criteria.title,
    author: criteria.author,
    categoryId,
    genreId,
    minRating: criteria.minRating,
    availableOnly: criteria.availableOnly,
  };
};

export const searchBooksByAI = async (userQuery) => {
  const criteria = await parseBookSearch(userQuery);

  const filters = await resolveSearchCriteria(criteria);

  return getBooks({
    ...filters,
    includeCopies: true,
  });
};