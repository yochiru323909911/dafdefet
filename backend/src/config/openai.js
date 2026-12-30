import OpenAI from 'openai';
import { openaiApiKey } from './env.js';

const openai = new OpenAI({
  apiKey: openaiApiKey,
});

export default openai;