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
`/api` to Express at `http://127.0.0.1:3001`. Vite preview uses the same proxy.

- `GET /api/runs` returns the ranked run summaries.
- `GET /api/runs/:id/metrics` returns the run's sampled points. An existing run
  with no samples returns an empty array. An unknown run returns a JSON 404.
