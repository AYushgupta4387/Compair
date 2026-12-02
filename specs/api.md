# Read contracts

The browser requests the same-origin Express endpoints through Vite locally and through a Vercel rewrite in production. Requests use GET and require no authentication or body.

| Client operation | HTTP endpoint | Response |
| --- | --- | --- |
| `listRuns()` | `GET /api/runs` | HTTP 200 with [run summaries](database.md) in default rank order. |
| `getRunMetrics(id)` | `GET /api/runs/:id/metrics` | HTTP 200 with ascending metric points. An existing run without samples returns an empty array. An unknown ID returns JSON with HTTP 404. |

A metric point contains `step`, `trainLoss`, `valLoss`, `valAccuracy`, and `learningRate`. The Axios adapter validates responses and rejects failed HTTP requests, malformed JSON, and invalid payloads. Comparison resolves both summaries from the list and handles each curve request independently.
