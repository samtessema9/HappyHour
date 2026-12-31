# HappyHour

Find happy hours near you.

- **client/**: React (Vite) and Material UI
- **server/**: Express API and MongoDB. It also serves the built client, so the whole app is one service.

## Run it locally

You need Node 22.12 or newer and a MongoDB database.

```sh
cp server/.env.example server/.env    # database address and login secret
cp client/.env.example client/.env    # Google Maps key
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
| Environment | `DB_CONNECTION_STRING`, `JWT_SECRET`, `GEOCODER_USER_AGENT`, `VITE_API_KEY` (read at build time) |

## Make someone an admin

Admins approve submitted venues, handle reports and edit any venue.

```sh
cd server && npm run make-admin -- <username>
```

## Convert venues from the first version

Venues saved before happy hours had days and map points need converting once:

```sh
cd server
npm run migrate-venues              # shows what would change
npm run migrate-venues -- --apply   # saves a backup file, then converts
```
