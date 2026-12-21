# Dafdafet

## דרישות

- Node.js 20.19 ומעלה (או 22.12 ומעלה)
- npm

## הפעלה

מתיקיית הפרויקט:

```sh
npm install
npm run dev
```

הפקודה מפעילה את שרת ה־API ואת ממשק ה־React יחד:

- ממשק: http://127.0.0.1:5173
- API: http://127.0.0.1:3001/api

אפשר ליצור `backend/.env` לפי `backend/.env.example` כדי לשנות את הגדרות
השרת המקומיות. קובצי `.env` אינם נשמרים ב־Git.

## עיצוב קוד

להפעלת Prettier על קובצי המקור:

```sh
npm run format
```