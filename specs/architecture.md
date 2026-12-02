# Architecture

```mermaid
flowchart LR
    Shell["Shell and ordered selection"] --> Home
    Shell --> Comparison
    Home --> Client["Axios client"]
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
| `client/src/api/runs.js` | Sends cancellable Axios requests and validates the decoded list and curve payloads. |
| `server/` | Validates the fixture at startup, ranks summaries, and serves curve points by run ID. |

Vite proxies `/api` in development and preview. Vercel forwards the same paths to the deployed Express origin and serves the React entry point for direct Comparison visits. The frontend build has no fixture or API dependency.
