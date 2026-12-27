# Backend

Express API for the Dafdafet application.

The backend runs with the root development command. Set `MONGODB_URI` and a
unique `JWT_SECRET` of at least 32 characters in `backend/.env` before starting
it. The server connects to MongoDB before it starts listening and logs a
confirmation when the connection succeeds.

The backend's pickup-address geocoder uses the Geoapify Geocoding API. Create a
Geoapify project, then set its API key as `GEOAPIFY_API_KEY` in
`backend/.env`. The key is only read by backend code. The free plan advertises
up to 3,000 requests per day and requires Geoapify and OpenStreetMap attribution.
The server sends the user's city, street, and house number to Geoapify when an
address is registered or changed; only verified GeoJSON Point coordinates are
stored.

The registration and profile address fields (`city`, `address.street`, and
`address.houseNumber`) are the single source of the pickup address. The server
geocodes them on registration or address changes and stores the GeoJSON Point
directly under `pickupLocation` as `{ type: "Point", coordinates: [longitude,
latitude] }`; clients must not submit coordinates.

Before deploying this schema change to a database with existing users, convert
their stored pickup points once in `mongosh`:

```js
db.users.updateMany(
  { "pickupLocation.coordinates.type": "Point" },
  [{ $set: { pickupLocation: "$pickupLocation.coordinates" } }]
);
```

For existing users who have no pickup point saved, run the backfill from the
backend directory. It first reports how many users need geocoding without
changing data; add `--apply` to geocode their saved city, street, and house
number through Geoapify and save both the point and geocoding timestamp:

```sh
npm run backfill:pickup-locations
npm run backfill:pickup-locations -- --apply --limit=500
```

The batch limit helps keep requests within Geoapify's daily quota. Users whose
addresses cannot be verified are reported and left unchanged; correct their
address and rerun the backfill.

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