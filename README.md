# CropWise — Crop Price & Weather Platform

Farmer-friendly web app (English / Telugu) showing official mandi prices, price history charts,
current weather, a 7-day forecast and condition-based weather alerts.

| Part | Technology |
|------|-----------|
| Frontend | React 19, Vite, JavaScript, CSS, Recharts |
| Backend | Node.js, Express (REST) |
| Database | PostgreSQL (`cropwise_db`) |
| Data | data.gov.in (mandi prices), Open-Meteo (weather + geocoding) |

```
cropwise/
  frontend/   React app (components, context, services, i18n, utils)
  backend/    Express API (config, routes, controllers, services, middleware)
  database/   schema.sql, seed.sql
```

## How it works (for your viva)

1. `POST /api/mandi/sync` downloads official records from data.gov.in, validates them
   (crop, market, date `DD/MM/YYYY`, prices) and inserts them into PostgreSQL. A UNIQUE
   constraint skips duplicates, so repeated syncing is safe.
2. `GET /api/crop-prices` returns the latest stored price for each crop/market (filters + pagination).
3. `GET /api/crop-prices/history` returns a daily modal-price series from stored dated records —
   **nothing is invented**. History only exists for dates you have synced (data.gov.in publishes the
   latest day's prices; sync regularly, e.g. daily, to build a longer history).
4. `GET /api/weather?lat=&lon=` calls Open-Meteo and returns current weather, 7-day forecast and alerts.
   Alerts appear only when a real forecast value meets a threshold: rain probability ≥ 70 %,
   temperature ≥ 35 °C, wind ≥ 30 km/h.
5. `GET /api/weather/geocode?q=` converts a place name into coordinates (Open-Meteo geocoding).
6. The API key lives only in `backend/.env`; the frontend never sees it.
7. Telugu: all text is in `frontend/src/i18n/translations.js`, served through `LanguageContext`.

### API summary
| Endpoint | Purpose |
|----------|---------|
| `GET /api/health` | Server + database status |
| `GET /api/crop-prices?crop=&state=&district=&market=&page=&limit=` | Latest prices |
| `GET /api/crop-prices/filters?state=&district=` | Dropdown options + data coverage |
| `GET /api/crop-prices/history?crop=&market=&state=&days=90` | Price history |
| `POST /api/mandi/sync` (header `x-sync-key`) body `{ "state":"Andhra Pradesh", "commodity":"Chilli", "maxPages":5 }` | Import official data |
| `GET /api/weather?lat=15.5057&lon=80.0499` | Weather + alerts |
| `GET /api/weather/geocode?q=Ongole` | Place search |

Crop-name variations (Chilli/Chili, Kabuli/Chickpea, Bengal Gram, Tobacco…) are handled in
`backend/src/services/cropAliases.js`.

## Setup on Windows

Install: **Node.js 18+** (nodejs.org) and **PostgreSQL 14+** (postgresql.org). Get a free API key at
https://data.gov.in (register → My Account → generate API key).

### 1. Database
Open **SQL Shell (psql)** or pgAdmin:
```sql
CREATE DATABASE cropwise_db;
```
Tables are created in step 2 (`npm run db:init`), or manually:
`psql -U postgres -d cropwise_db -f database/schema.sql`

### 2. Backend
```powershell
cd backend
copy .env.example .env        # then edit .env: DATABASE_URL password, DATA_GOV_API_KEY, SYNC_API_KEY
npm install
npm run db:init
npm run dev                   # http://localhost:5000/api/health
```

### 3. Import real prices (needs your API key)
```powershell
curl.exe -X POST http://localhost:5000/api/mandi/sync -H "Content-Type: application/json" -H "x-sync-key: YOUR_SYNC_API_KEY" -d "{\"state\":\"Andhra Pradesh\",\"maxPages\":5}"
```
The response shows `received`, `inserted`, `duplicates`, `invalid`. Repeat daily for a longer history.

### 4. Frontend
```powershell
cd frontend
copy .env.example .env        # VITE_API_URL=http://localhost:5000
npm install
npm run dev                   # http://localhost:5173
```
Production build: `npm run build` (output in `frontend/dist`).

## Production deployment

* **Database**: create a PostgreSQL instance (Neon, Supabase, Render, Railway…), then run
  `database/schema.sql` on it. Set `PGSSL=true` if the provider requires SSL.
* **Backend** (Render / Railway / any Node host): root `backend`, build `npm install`, start
  `npm start`. Environment variables: `DATABASE_URL`, `PGSSL`, `DATA_GOV_API_KEY`,
  `DATA_GOV_RESOURCE_ID`, `SYNC_API_KEY` (long random value — required in production, otherwise the
  sync endpoint refuses to run), `NODE_ENV=production`, `CORS_ORIGIN=https://your-frontend-url`.
  Schedule the sync daily with the host's cron job calling `POST /api/mandi/sync`.
* **Frontend** (Netlify / Vercel / Cloudflare Pages): root `frontend`, build `npm run build`,
  publish `dist`. Set `VITE_API_URL=https://your-backend-url` *before* building.

## What you must configure manually
- `backend/.env` — `DATABASE_URL` (your PostgreSQL password), `DATA_GOV_API_KEY`, `SYNC_API_KEY`.
- `frontend/.env` — `VITE_API_URL` for deployment.
- Create the `cropwise_db` database and run the schema.
- Run the sync at least once (price cards stay empty until real data is imported — by design).

## Notes and limitations
- Prices are in ₹ per quintal as published by data.gov.in. The "modal price" is the main value.
- The `filters[state.keyword]` parameter of the data.gov.in API is a hint; the backend re-checks every
  record locally, so wrong filter support can never insert wrong data.
- Open-Meteo has no reverse geocoding, so GPS locations are labelled "Your location".
- Old hardcoded sample prices, fake weather and the fake 7-day chart from the original frontend were removed.
