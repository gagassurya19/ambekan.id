# ambekan.id

`ambekan.id` is an open-source air quality monitoring app built with Next.js, Prisma, and PostgreSQL.

It provides:
- dashboard analytics (summary, line chart, pie chart, station list)
- station detail page with AQI history
- management page for station CRUD
- WAQI synchronization + sync logs

## Tech Stack

- Next.js (App Router)
- TypeScript
- React + Tailwind CSS
- Prisma ORM
- PostgreSQL
- WAQI API as external data source

## Project Structure

```text
app/
  (pages)/
    dashboard/              # dashboard page
    management/             # management page
    station/[id]/           # station detail page
  api/
    dashboard/              # dashboard endpoints
    management/             # management CRUD endpoints
    station/                # station endpoints
    sync/                   # sync endpoints
components/                 # UI and feature components
lib/                        # helper utilities and prisma client
prisma/                     # schema and seed
```

## Getting Started

### 1. Prerequisites

- Node.js 20+
- PostgreSQL
- npm
- WAQI token

### 2. Install dependencies

```bash
npm install
```

### 3. Configure environment

Create `.env` in project root:

```bash
DATABASE_URL="postgresql://USER:PASSWORD@HOST:5432/DB_NAME?schema=public"
WAQI_TOKEN="your_waqi_api_token"
WAQI_BBOX="-11.092166,93.867188,6.315299,141.064453"
```

Notes:
- `WAQI_BBOX` is optional (default already covers Indonesia).
- Never commit your `WAQI_TOKEN`.

### 4. Prepare database

```bash
npx prisma db push
npm run db:seed
```

If you already manage migrations in your environment:

```bash
npx prisma migrate deploy
```

### 5. Run app

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

## NPM Scripts

- `npm run dev` - run dev server
- `npm run build` - build production app
- `npm run build:all` - generate prisma client + build
- `npm run start` - run production server
- `npm run lint` - run eslint
- `npm run db:seed` - run seed script

## API Endpoints

### Dashboard

- `GET /api/dashboard/stats` - summary stats (total/avg/high/low AQI + last sync)
- `GET /api/dashboard/line-chart` - AQI trend by selected date range
- `GET /api/dashboard/pie-chart` - AQI category distribution by latest station record
- `GET /api/dashboard/stations` - station list for dashboard explorer (search + pagination)

### Station

- `GET /api/station` - list all stations from database
- `GET /api/station/:id` - station detail + pollutants from WAQI
- `GET /api/station/:id/history` - AQI history from database for a station

### Management

- `GET /api/management` - list stations with latest AQI (search, sort, pagination)
- `POST /api/management` - create manual station
- `PATCH /api/management/:id` - update manual station
- `DELETE /api/management/:id` - delete station and related AQI history

### Sync

- `POST /api/sync` - sync station + AQI data from WAQI into database
- `GET /api/sync/logs` - get latest sync logs

## Database Model (High Level)

- `Station` - station info (`stationUid`, name, coordinates, source, lastSyncAt)
- `AqiRecord` - AQI time-series data linked to `Station`
- `SyncLog` - sync execution logs (status, dataCount, executedAt, err)

## Contributing

1. Fork this repository
2. Create your feature branch
3. Commit your changes
4. Open a pull request with clear context and test steps

Recommended in PR description:
- problem being solved
- screenshots (if UI changed)
- manual test steps

## License

Add your preferred open-source license (for example MIT) in a `LICENSE` file.
