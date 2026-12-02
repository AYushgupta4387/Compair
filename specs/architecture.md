# Architecture

```mermaid
flowchart LR
    Shell["Shell and ordered selection"] --> Home
    Shell --> Comparison
    Shell --> Client["Fetch API"]
    Comparison --> Client
    Comparison --> Analysis["Comparison analysis"]
    Client --> Proxy["Same-origin /api"]
    Proxy --> Express
    Express --> Fixture["Validated JSON snapshot"]
```

| Module | Ownership |
| --- | --- |
| `client/src/app/` | Shared navigation, ordered selection, and comparison URLs. |
| `client/src/features/home/` | Displays API ranking and owns interactive filtering, sorting, selection, and list recovery. |
| `client/src/features/comparison/` | Compares raw values, renders the chosen pair, and loads each curve independently. |
| `client/src/api/runs.js` | Fetches the run summaries and curves with cancellation and basic response checks. |
| `server/` | Validates the fixture at startup, ranks summaries, and serves curve points by run ID. |

Vite proxies `/api` to Express on port 3001 in local development and preview. The frontend build has no fixture or API dependency.
