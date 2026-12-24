# Backend

Express API for the Dafdafet application.

The backend runs with the root development command. Set `MONGODB_URI` and a
unique `JWT_SECRET` of at least 32 characters in `backend/.env` before starting
it. The server connects to MongoDB before it starts listening and logs a
confirmation when the connection succeeds.

The backend's pickup-address geocoder uses Google Maps Geocoding API v4. For
development, you can get a no-cost Maps Demo Key at
https://developers.google.com/maps/billing-and-pricing/demo-key-setup and set
it as `GOOGLE_MAPS_API_KEY` in `backend/.env`. The demo key is for prototyping
only and has a limit of 100 requests per day. The key is only read by backend
code; use a production-appropriate key before deployment.

To run it by itself:

```sh
npm run dev
```

The basic health endpoint is available at `http://127.0.0.1:3001/api/`.
MongoDB connects when the server starts; no extra health-check query is run.
Copy `.env.example` to `.env` and set the required values. The `JWT_SECRET`
must not be left empty; it is used to sign login tokens.

The public `GET /api/books/map` endpoint returns one location per eligible
lender with available books. It accepts `search`, `title`, `author`, repeated
`categories` and `genres` query parameters, and `sortBy`. `onlyAvailable` is
accepted for catalog filter compatibility; map results always contain only
available copies. The response includes lender IDs, coordinates, book IDs,
titles, and available-copy counts, but no textual pickup address or full user
record.