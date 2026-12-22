# FindIt – Campus Lost & Found
Stack: React (Vite) + Express + MySQL + JWT + bcrypt.

## Run
1. MySQL: `mysql -u root -p < server/schema.sql`
2. Server: `cd server && cp .env.example .env` (edit DB password) `&& npm install && npm start` (port 5000)
3. Client: `cd client && npm install && npm run dev` (port 5173, proxies /api to 5000)
Default admin (created on first start): admin@findit.com / Admin@123  -> change it.
4. Sample data (optional, for demo/screenshots): `cd server && npm run seed` (SQLite or MySQL). Or import `schema.sql`, which already contains the sample rows. Logins: admin@findit.com / Admin@123, sara@example.com / Test@1234.

## Test checklist
Register -> Login -> Report lost/found -> Edit/Delete own report -> Claim a found item -> Login as admin -> approve/reject claim -> Manage users (role/delete) -> user cannot open /admin.

## Notes
- Images are saved in `server/uploads` (JPG/PNG/WEBP/GIF, max 4MB). Old databases are migrated automatically (adds `items.image`).
- UI language: Arabic (default, RTL) / English, toggle in the navbar.

## No-database quick start
Default mode uses SQLite (file `server/findit.sqlite`): just `npm install && npm start` in server. For MySQL: set `DB_MODE=mysql` in `.env` and import `schema.sql`.

## Ethics & privacy features
- **Consent log:** at registration two boxes are required (Terms + Privacy Policy, and Data collection). Each is saved in the `consents` table with `consent_type`, policy `version` and `accepted_at`. Users see them in **My Account**; admins see the consent date in Manage Users.
- **Self-service account:** `/account` lets users edit their name, download their data (JSON) and delete their account (password required). Deletion cascades to reports, claims, consent records and uploaded photos.
- **Pages:** About (team + contact), Privacy Policy (data collected, who has access, retention, rights), Terms (incl. limitation of liability), Consent. **Edit `client/src/siteInfo.js`** with your real team names and contact email. Text is in `client/src/legal.js`.
- **Sessions:** JWT in an `httpOnly`, `SameSite=Lax` cookie (no token in localStorage). Turn on `COOKIE_SECURE=true` when served over HTTPS.

## Deploy with HTTPS (one URL for client + API)
1. `cd client && npm install && npm run build` (creates `client/dist`, which the server serves automatically).
2. On a host that gives you HTTPS (Render, Railway, ...): start command `cd server && npm install && npm start`, and set env vars `NODE_ENV=production`, `JWT_SECRET=<long random>`, `COOKIE_SECURE=true`, `FORCE_HTTPS=true`.
3. Note: SQLite file and `server/uploads` need a persistent disk on the host (or use MySQL).

## Testing on a phone (same Wi-Fi)
`cd client && npm run dev -- --host`, then open `http://<laptop-ip>:5173`. No code change is needed: the client calls `/api` and Vite proxies it to the server.

## Deploy on Vercel (client + API) with a cloud MySQL database
Vercel has a read-only disk, so SQLite and `server/uploads` cannot be used there. In cloud mode (`DB_MODE=mysql`) the tables are created automatically and uploaded photos are stored in the database.
1. Create a free MySQL-compatible database (e.g. TiDB Cloud) and note host, port, user, password, database name.
2. Push this folder to GitHub. In Vercel: Import the repo, set **Root Directory** to the folder that contains `vercel.json` (this `findit` folder), Framework preset **Other**.
3. Environment Variables: `DB_MODE=mysql`, `DB_HOST`, `DB_PORT`, `DB_USER`, `DB_PASS`, `DB_NAME`, `DB_SSL=true`, `JWT_SECRET=<long random>`, `COOKIE_SECURE=true`.
4. Deploy. (Optional) load the sample data from your laptop: put the same DB_* values in `server/.env`, then `cd server && npm install && npm run seed`. Never commit `.env`.
5. Log in as admin@findit.com / Admin@123 and change the password.
