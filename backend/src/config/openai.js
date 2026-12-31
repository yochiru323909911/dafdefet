
import OpenAI from 'openai';
import { openaiApiKey } from './env.js';

const openai = openaiApiKey
  ? new OpenAI({ apiKey: openaiApiKey })
  : null;

export default openai;
