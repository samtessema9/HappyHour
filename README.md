# HappyHour

Find happy hours near you.

- **client/**: React (Vite) and Material UI
- **Map**: Leaflet with OpenStreetMap, which needs no key
- **server/**: Express API and MongoDB. It also serves the built client, so the whole app is one service.

## Run it locally

You need Node 22.12 or newer and a MongoDB database.

```sh
cp server/.env.example server/.env    # database address and login secret
npm run setup
npm run dev:server                    # API on http://localhost:3001
npm run dev:client                    # app on http://localhost:5173, in a second terminal
```

If the API runs on another port, start the client with `API_URL=http://localhost:<port>`.

## Deploy

One Node service, from the root of the repository:

| Setting | Value |
| --- | --- |
| Build command | `npm run build` |
| Start command | `npm start` |
| Environment | `DB_CONNECTION_STRING`, `JWT_SECRET`, `GEOCODER_USER_AGENT` |

## Make someone an admin

Admins approve submitted venues, handle reports and edit any venue.

```sh
cd server && npm run make-admin -- <username>
```

## Import Seattle happy hours

Everything stays in `server/import/`, which Git ignores, until the last step. That step fills the review queue, and nothing is public until an admin approves it.

```sh
cd server
npm run find-venues -- 50           # reads 50 venue websites. Leave out the number to read them all
npm run check-readings              # checks import/readings.json against those websites
npm run import-venues               # shows what would be added
npm run import-venues -- --apply    # adds it to the review queue
```

Between the first two steps, read the snippets in `import/places.json` and write each venue's days, times and deals to `import/readings.json`. This is the one part done by hand or by an AI assistant. The format is at the top of `server/scripts/checkReadings.js`.

Places come from OpenStreetMap, so keep its credit on the map.

## Convert venues from the first version

Venues saved before happy hours had days and map points need converting once:

```sh
cd server
npm run migrate-venues              # shows what would change
npm run migrate-venues -- --apply   # saves a backup file, then converts
```
