# Compair API

Use Node.js 24. From the repository root, run `npm ci --prefix server` and
`npm start --prefix server`. The API listens on `127.0.0.1:3001` by default.
Set `PORT` to change the port or use `npm run dev --prefix server` for watch mode.
Set `HOST=0.0.0.0` on hosts that require the API to listen on all interfaces.
Browser requests are allowed from Vite on port 5173 at `localhost` or
`127.0.0.1`. Set `FRONTEND_ORIGIN` to use a different origin.

Place the original starter fixture at `server/data/experiments.json` or set
`COMPAIR_EXPERIMENTS_FILE` to its absolute path. The local fixture is ignored by Git.

Run `npm run dev --prefix client` from the repository root in a second terminal. Vite forwards
`/api` to the local Express listener. Set `COMPAIR_API_ORIGIN` in Vite's process
environment to use another listener. Production preview uses the same proxy.

For release, provision an approved fixture on the Express host, set the Vercel
project Root Directory to `client`, and configure
`COMPAIR_API_ORIGIN` in the Vercel frontend project's build environment with the
Express HTTPS origin. Vercel forwards `/api/*` and serves the SPA on `/comparison`.

- `GET /api/runs` returns the ranked run summaries.
- `GET /api/runs/:id/metrics` returns the run's sampled points. An existing run
  with no samples returns an empty array. An unknown run returns a JSON 404.
