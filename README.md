# Plastic Waste Reduction Campaign

A small Express and vanilla JavaScript dashboard for recording plastic collection, segregation, and replacement actions. Campaign records and the reduction target are persisted as JSON files under `data/`.

## Run locally

Requires Node.js 18 or newer.

```powershell
npm.cmd install
$env:ADMIN_EMAIL="admin@example.com"
$env:ADMIN_PASSWORD="use-a-private-password-of-at-least-12-characters"
npm.cmd start
```

Open [http://localhost:3000](http://localhost:3000). Users can register from the sign-in page. The admin account is configured privately with `ADMIN_EMAIL` and `ADMIN_PASSWORD`; set both variables before starting the server. Admin passwords must be at least 12 characters. On first start, the app creates `data/logs.json` with seven example actions, `data/config.json` with a 500 kg baseline target, and `data/users.json` for password hashes. Existing campaign data and user accounts are preserved on restart. Sessions expire after eight hours and are cleared when the server restarts.

Users can add campaign actions and view campaign data. Admins can also delete actions and change the reduction target.

## Google sign-in

Google sign-in is optional and appears only after OAuth credentials are configured. In Google Cloud Console, configure the OAuth consent screen and create an OAuth client ID for a **Web application**. Add this exact authorized redirect URI:

```text
http://localhost:3000/api/auth/google/callback
```

Set the client credentials in the same PowerShell window used to start the server:

```powershell
$env:GOOGLE_CLIENT_ID="your-client-id.apps.googleusercontent.com"
$env:GOOGLE_CLIENT_SECRET="your-client-secret"
$env:GOOGLE_REDIRECT_URI="http://localhost:3000/api/auth/google/callback"
npm.cmd start
```

For deployment, register the HTTPS callback URL in Google Cloud Console and set `GOOGLE_REDIRECT_URI` to that exact URL. Keep the client secret private and never commit it. Google sign-in creates a user account on first sign-in; a verified Google email matching `ADMIN_EMAIL` receives the admin role.

## API

- `POST /api/auth/register` creates and signs in a user account. Passwords must be at least 12 characters.
- `POST /api/auth/login` accepts `email`, `password`, and `role` (`user` or `admin`); `POST /api/auth/logout` ends the session.
- `GET /api/auth/google/status` reports whether Google OAuth has been configured; `GET /api/auth/google` starts sign-in.
- `GET /api/records?type=all&q=` returns records, computed metrics, SDG breakdowns, and the unfiltered record count to signed-in users. `type` accepts `all`, `collection`, `segregation`, or `replacement`.
- `POST /api/records` creates an action for a signed-in user. Required fields: `actionType`, `itemName`, `quantityKg` (> 0), `estimatedPlasticReducedKg` (>= 0), and `locationOrZone`. `notes` is optional.
- `PATCH /api/target` accepts `{ "baselineTargetKg": 500 }` and persists the new target; admin only.
- `DELETE /api/records/:id` removes an action; admin only.

## Measurement notes

The dashboard sums the `estimatedPlasticReducedKg` supplied with each record; it does not claim audited or independently measured reductions. The logging form uses a planning estimate: collected material is estimated at its entered weight, sorted material at 80% of entered weight, and replacements at 110% (125% for refill/reusable items). Adjust the estimate upstream if campaign-specific measurement rules differ. Avoid counting the same material twice across collection and segregation records.

SDG 11 attributes recovery to collection and segregation actions, SDG 12 attributes outcomes to replacement actions, and SDG 13 summarizes all logged reductions. The baseline progress is total estimated reduction divided by the configurable baseline target, capped at 100% for display.

The nearby recovery map requests browser location only after the user selects **Use my location**. Coordinates are used for that search, are not stored by this app, and are sent to OpenStreetMap's public Overpass service. The map shows OpenStreetMap recycling facilities; plastic acceptance and opening hours must be confirmed with each facility. Geolocation requires a secure context such as localhost or HTTPS.

## Structure

- `server.js`: Express setup and static hosting
- `src/auth.js` and `src/routes/auth.js`: password hashing, sessions, and account endpoints
- `src/routes/records.js`: record list, validation, creation, and deletion
- `src/routes/target.js`: target updates
- `src/metrics.js`: aggregate and SDG calculations
- `src/store.js`: JSON file initialization and persistence
- `public/`: accessible dashboard, styles, and client-side interactions
