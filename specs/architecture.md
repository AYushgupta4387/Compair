# Architecture

React and the two-screen shell are confirmed. Module boundaries, client-side analysis, and static delivery below are proposed.

```mermaid
flowchart LR
    Shell["Shell and session"] --> Home["Home"]
    Shell --> Comparison["Comparison"]
    Home --> Data["Experiment Data"]
    Comparison --> Data
    Home --> Analysis["Experiment Analysis"]
    Comparison --> Analysis
    Data --> Assets["Static summaries and curves"]
    Fixture["Starter fixture"] --> Generator["Build-time conversion"] --> Assets
```

| Module                | Public surface                                    | Ownership and failure behavior                                                                                                                                     |
| --------------------- | ------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| Shell and session     | `selectedRunIds`, `toggleRun(id)`                 | Owns navigation and ordered selection. Caps selection at two distinct valid IDs and reports a rejected third attempt. Pages own feedback copy.                     |
| Home and Comparison   | One route component each                          | Own rendering, focus and screen-local loading, errors, and recovery. Home ranks and selects. Comparison presents paired evidence. Neither imports the other.       |
| Experiment Data       | `listRuns()`, `getRunMetrics(id)`                 | Owns asset paths, decoding, and dependency failures. It returns data or a failed read. A failed curve request cannot invalidate summaries or the other curve.      |
| Experiment Analysis   | `rankRuns(runs)`, `compareRuns(left, right)`      | Owns deterministic ranking and raw-value differences. Pure functions return rank and comparison data. They do not fetch, manage selection, or format display text. |
| Build-time conversion | Fixture input to summary and per-run curve assets | Validates source shape, preserves raw values, and reports invalid input at build time. Browser code consumes only the published shapes.                            |

Suggested folders follow the existing draft plan: `src/app/`, `src/features/home/`, `src/features/comparison/`, `src/experiments/`, `src/styles/`, `data/`, and `scripts/`. Shared modules never import screens. Feature components do not access static URLs directly. Use one base-path setting for browser reads and route deployment. Report fixture failures with field and run ID when available, and show concise recovery messages in the UI. No remote logging is proposed.
