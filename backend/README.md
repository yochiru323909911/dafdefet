# Backend

Express API for the Dafdafet application.

The backend runs with the root development command. Set `MONGODB_URI` and a
unique `JWT_SECRET` of at least 32 characters in `backend/.env` before starting
it. The server connects to MongoDB before it starts listening and logs a
confirmation when the connection succeeds.

To run it by itself:

```sh
npm run dev
```

The basic health endpoint is available at `http://127.0.0.1:3001/api/`.
MongoDB connects when the server starts; no extra health-check query is run.
Copy `.env.example` to `.env` and set the required values. The `JWT_SECRET`
must not be left empty; it is used to sign login tokens.