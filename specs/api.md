# Read contracts

For the proposed deployment, Vercel serves the React build and generated JSON together. Each GET below is an actual browser request for a file. No mock server, Vercel Function, or custom backend handles it. The build reads the starter kit fixture and emits the list and per-run curves before deployment.

These proposed browser interfaces are independent of the delivery choice. No authentication, request bodies, or writes are needed.

| Operation                     | Proposed static request                                    | Response and failure                                                                                                                                                                                           |
| ----------------------------- | ---------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `listRuns()` · R1, R2, R4, R7 | `GET /data/runs.json` under the deployment base path       | HTTP 200 gives an array of [run summaries](database.md). A network, HTTP, or decode failure rejects the operation. The caller may retry.                                                                       |
| `getRunMetrics(id)` · R5, R6  | `GET /data/metrics/run-0399.json` under the same base path | HTTP 200 gives an ascending array of metric points. An empty array succeeds with no plot. Unknown IDs and HTTP, network, or decode failures are unavailable reads. HTML fallback responses must fail decoding. |

Illustrative point response: `[{"step":0,"trainLoss":2.35,"valLoss":2.46,"valAccuracy":0.10,"learningRate":0.000058}]`. For summaries the complete field contract is in [database.md](database.md). Validate externally received data at the adapter boundary. Use only IDs from decoded summaries for selection and curve reads. Screens consume data or a typed failure category and choose their own copy.

The earlier starter kit review reported `GET /experiments/runs`, `GET /experiments/runs/:id`, and `GET /experiments/runs/:id/metrics`. The per-run routes return 404 for an unknown ID. If the starter API is selected, adapt its current payloads to the same client interfaces. Both selected summaries can come from the list.
