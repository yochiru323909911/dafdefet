import { parseBookSearch } from '../src/modules/ai/ai.service.js';



const query = 'אני מחפשת ספרי פנטזיה לנוער, בדירוג 4 ומעלה, שיהיו זמינים להשאלה';

try {
  const criteria = await parseBookSearch(query);

  console.log('Parsed search criteria:');
  console.log(JSON.stringify(criteria, null, 2));
} catch (error) {
  console.error('AI search parsing failed:', error.message);
  process.exitCode = 1;
}