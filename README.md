# Compair

Compair is a dashboard for finding and comparing machine learning training runs. The starter dataset contains 400 finished, running, and crashed experiments.

## Explore and compare

- **Home** lists all runs. Filter by status or model, sort by column, and select two runs to compare.
- **Comparison** shows peak validation accuracy, final validation loss, duration, training settings, and validation accuracy over time. Comparison leads based on incomplete results are marked provisional. Copy the URL to reopen the same pair in the same order.
- The default ranking groups finished runs first, then running runs, then crashed runs. Within each group, higher peak validation accuracy ranks first.

## Run locally

Use Node.js 24.x and npm. Run these commands from the repository root.

```sh
npm ci --prefix server
npm ci --prefix client
```

Place the original starter-kit fixture at `server/data/experiments.json`, or set `COMPAIR_EXPERIMENTS_FILE` to the fixture's absolute path in the API terminal. Obtain the fixture from the original starter kit. Express validates it at startup.

Start the Express API in one terminal.

```sh
npm start --prefix server
```

Start the Vite app in another terminal and open [http://localhost:5173](http://localhost:5173).

```sh
npm run dev --prefix client
```

Vite forwards `/api` to `http://127.0.0.1:3001`. Set `COMPAIR_API_ORIGIN` in the Vite terminal if Express runs at a different origin.

## Build and verify

```sh
npm run build --prefix client
node --test tests/c07.test.mjs
```

The build writes to `client/dist/` and can run without Express or the fixture. The tests require the starter fixture at the path configured above. To serve the production build locally, keep Express running and use `npm run preview --prefix client`.

## Project structure

| Directory | Responsibility |
| --- | --- |
| `client/` | React and Vite frontend with React Router, TanStack Table, Recharts, and Axios |
| `server/` | Express API that reads the JSON fixture and ranks runs |
| `tests/` | Data contract, comparison, routing, and browser checks |
| `specs/` | Product requirements and technical specifications |

The API exposes `GET /api/runs` for ranked run summaries and `GET /api/runs/:id/metrics` for per-step metrics. See the [API contract](specs/api.md) and [server README](server/README.md).

## Deploy

Host Express separately over HTTPS and provision an approved copy of the fixture on that host. Set the Vercel Root Directory to `client` and set `COMPAIR_API_ORIGIN` in the Vercel build environment to the Express HTTPS origin, with no path. The Vercel configuration forwards `/api/*` to Express and serves direct links to `/comparison?a=<run-id>&b=<run-id>`.

See [project state](state.md) for release status.
