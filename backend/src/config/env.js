import { resolve, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import dotenv from 'dotenv';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

dotenv.config({ path: resolve(__dirname, '../../.env') });

const port = Number(process.env.PORT || 3001);

if (!Number.isInteger(port) || port < 1 || port > 65535) {
  throw new Error('PORT must be an integer between 1 and 65535.');
}

if (
  !process.env.JWT_SECRET ||
  process.env.JWT_SECRET.trim().length < 32 ||
  process.env.JWT_SECRET === 'replace-with-a-long-random-secret'
) {
  throw new Error(
    'JWT_SECRET must be set to a unique secret of at least 32 characters in backend/.env.'
  );
}
const openaiApiKey = process.env.OPENAI_API_KEY?.trim();

if (!openaiApiKey) {
  throw new Error(
    'OPENAI_API_KEY must be set in backend/.env.'
  );
}

export { port, openaiApiKey  };