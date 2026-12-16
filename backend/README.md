# Backend

Express API for the Dafdafet application.

The backend runs with the root development command. Set `MONGODB_URI` in
`backend/.env` before starting it. The server connects to MongoDB before it
starts listening and logs a confirmation when the connection succeeds.

To run it by itself:

```sh
npm run dev
```

The basic health endpoint is available at `http://127.0.0.1:3001/api/health`.
MongoDB connects when the server starts; no extra health-check query is run.
Copy `.env.example` to `.env` to override the default port.