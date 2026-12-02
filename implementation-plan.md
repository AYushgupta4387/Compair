# Compair implementation plan

**Status:** C01–C04, C06, and C07 are implemented. See [project state](state.md) for verification and release blockers.

**Outcome:** A researcher opens the deployed app, browses all 400 training runs, selects any two distinct runs, and explains their choice using validation metrics, training duration, curves, and settings.

## Scope and build order

The [Express migration](#express-migration) follows C04 and precedes C05. C01–C04 document the original static build; C06 and C07 supersede its data delivery. Verify the production API and frontend together in C05.

| Ticket | Deliverable                                              | Depends on    | Budget |
| ------ | -------------------------------------------------------- | ------------- | ------ |
| C01    | Scaffold the React project and shared navigation         | None          | 15 min |
| C02    | Deliver experiment summaries and curves as static assets | C01           | 20 min |
| C03    | Browse, rank, and select runs on Home                    | C01, C02      | 40 min |
| C04    | Compare a selected pair and inspect the evidence         | C01, C02, C03 | 60 min |
| C05    | Verify, deploy, and prepare the interview handoff        | C01–C04       | 45 min |

C03 and C04 are the two user-facing feature slices. Each owns the complete frontend flow for its screen, including its data reads, interactions, and recovery states. C02 owns the linked data delivery for both flows. C01 and C05 cover scaffolding and release. An agent can take any ticket whose dependencies are done using the instructions and interfaces below.

**Current implementation:** The Vite and React frontend reads ranked summaries and curves through same-origin `/api` requests. Express validates and serves the starter fixture. The React shell holds the selected IDs across routes, and Comparison restores the ordered pair from its URL on direct visits and refresh. Express orders runs by status (finished, running, then crashed), then by descending peak validation accuracy, with unavailable values last and ties broken by run ID. See the [architecture](specs/architecture.md) and [API contract](specs/api.md) for current module paths and interfaces.

The build covers the default ranking, interactive column sorting, status and model filters, one chart, and shareable comparison URLs. The release requires the public deployment, GitHub source, and root `decisions.md`.

## Original static implementation (C01–C04)

This section records the original structure and data contract. C06 and C07 replaced static data delivery with Express and removed the generator.

| Module                   | Location                                         | Public interface and ownership                                                                                                                                                                |
| ------------------------ | ------------------------------------------------ | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Shell and shared session | `src/app/`                                       | Route layout and navigation. Provides `selectedRunIds` and `toggleRun(id)` to both routes. The toggle preserves selection order and reports when the two-run limit is reached.                |
| Experiment data          | `data/`, `scripts/`, `src/experiments/data.js`   | `listRuns()` returns all summaries. `getRunMetrics(id)` returns one curve. Both are asynchronous. Asset paths, parsing, and HTTP errors stay inside the module.                               |
| Experiment analysis      | `src/experiments/analysis.js`                    | `rankRuns(runs)` returns a ranked copy. `compareRuns(left, right)` returns metric outcomes, gaps, and settings differences from raw values. Add functions as their feature tickets need them. |
| Home and Comparison      | `src/features/home/`, `src/features/comparison/` | Each exports its route component. Tables, chart rendering, and view-specific states stay internal to their respective features. Feature modules do not import one another.                    |

Place shared design tokens and base styles in `src/styles/`. Keep the original fixture in `data/` and generated assets in an ignored `public/data/` directory. Generate assets as part of dev and production build commands. Preserve the existing planning files and visual preview.

### Data contract

- `GET {base}/data/runs.json` returns an array of 400 summaries. Each contains `id`, `name`, `status`, `durationMinutes`, `params`, `tags`, and `summary` with `bestValAccuracy` and `finalValLoss`. Preserve `createdAgoMs` if retained from the fixture. The MVP has no use for synthetic absolute timestamps.
- `GET {base}/data/metrics/{id}.json` returns ascending sampled points with `step`, `trainLoss`, `valLoss`, `valAccuracy`, and `learningRate`. Convert the fixture's parallel arrays into point objects. Preserve raw numbers and source nulls.
- An empty curve is a successful empty result. An HTTP or decode failure rejects the data call so the screen can show its local recovery state. A failure for one run must leave the other run's curve usable.

### Visual reference index

These screenshots are references for layout and hierarchy. Use the dark tokens and component rules in [design.md](specs/design.md) for Compair.

- **V1** [GitHub Actions sidebar screenshot](https://docs.github.com/en/actions/how-tos/monitor-workflows/view-workflow-run-history#viewing-details-for-a-specific-workflow-run) for the shared rail.
- **V2** [GitHub Issues sort and list screenshot](https://docs.github.com/en/issues/tracking-your-work-with-issues/using-issues/filtering-and-searching-issues-and-pull-requests#sorting-issues-and-pull-requests) for the Home toolbar and row density.
- **V3** [GitHub Files changed and diff view screenshots](https://docs.github.com/en/pull-requests/how-tos/review-pull-requests/reviewing-proposed-changes-in-a-pull-request#starting-a-review) for aligned comparison columns. [Compair preview](run-explorer-preview.html) illustrates the metric chart and settings content with sample data. Follow `specs/design.md` for the two-screen arrangement.

## C01 Scaffold the project and shared navigation

**Type:** Frontend foundation. **Dependencies:** None. **Blockers:** An available Node/npm environment compatible with the chosen Vite version and permission to install dependencies.

**Read:** [AGENTS.md](AGENTS.md), [state.md](state.md), [decisions.md](decisions.md), [requirements](specs/requirements.md), and [design.md](specs/design.md) sections on layout, navigation, typography, and palette. **Visual reference:** V1.

Set up the dev/build/preview scripts and the source structure above. Create the responsive shell with Home at `/` and Comparison at `/comparison`. Wire the shared selection state contract. Give Comparison its functional empty state and link back to Home. Use a minimal placeholder on Home until C03 embeds its feature. Document the selected Node version and local commands.

### Acceptance criteria

- A clean dependency install succeeds and `npm run dev` and `npm run build` work.
- Both routes render inside the same Compair shell. Sidebar links and browser Back/Forward navigate correctly. The active link exposes `aria-current="page"`.
- Opening Comparison with an empty session shows **Select two runs to compare**. **Go to runs** opens Home.
- At 1280, 768, and 375 px, both navigation links remain keyboard-accessible, focus is visible, and the shell has no page-level horizontal overflow.

## C02 Publish the experiment fixture for both screens

**Type:** Backend/data delivery. **Dependencies:** C01. **Blockers:** The [supplied fixture](../../starter-kit/data/experiments.json) is verified locally. Check publication terms before adding the fixture to a public repository or publishing generated assets.

**Read:** [AGENTS.md](AGENTS.md), [state.md](state.md), [decisions.md](decisions.md), [requirements](specs/requirements.md) R1 and R4–R7, and this plan's data contract. Consult the starter `README.md` and `experiments.mjs` if needed to check source semantics.

Keep the provided fixture intact and build a reproducible generator that produces the two asset shapes above. Validate unique IDs, supported statuses, and matching metric column lengths. Integrate generation into dev and build. Supply a clear diagnostic when fixture validation fails. The frontend tickets own their browser data calls.

### Acceptance criteria

- A clean production build generates 400 distinct summaries, covering 353 finished, 18 running, and 29 crashed runs, with no metric arrays in summaries.
- Curves preserve source values and end at the last recorded step. A completed run and a crashed run with partial points both match their source data. Null summary values remain null and zero stays numeric.
- Re-running generation with the same input gives the same asset contents. A direct HTTP request for each asset shape returns JSON in the production preview.

## C03 Browse, rank, and select runs on Home

**Type:** Frontend feature. **Dependencies:** C01 for shell and selection, C02 for summaries. **Blockers:** The summary contract must be available for integration. A contract-shaped test fixture can support local work while the real fixture is being prepared.

**Read:** [AGENTS.md](AGENTS.md), [state.md](state.md), [decisions.md](decisions.md), [requirements](specs/requirements.md) R1–R3 and R6–R7, [design.md](specs/design.md) Home, controls, and responsive rules, and this plan's data and selection contracts. **Visual references:** V1 and V2.

Build Home's complete flow from loading the list through selecting and navigating with a pair. Add `listRuns()` to Experiment Data and the rank function to Experiment Analysis. Keep the table, toolbar, and user-facing load states in Home. Use native row checkboxes and a visible selection count.

### Acceptance criteria

- All 400 unique rows are accessible and expose the specified columns. The default rank is visible, follows the stated grouping and tie rules, and marks partial and unavailable metrics.
- The researcher can select any two distinct runs using pointer or keyboard. A third attempt preserves the original pair and explains how to choose another. **Compare selected** is enabled only with two IDs, opens Comparison, and preserves the pair on return.
- Loading and failed summary requests are distinguishable. **Retry** makes a new request and replaces the error after success.
- The table header stays aligned during scrolling, and horizontal scroll is contained to the table on narrow screens.

## C04 Compare results, curves, and settings

**Type:** Frontend feature. **Dependencies:** C01 for navigation, C02 for summaries and curves, C03 for the production pair-selection flow. **Blockers:** The route must receive a valid pair for end-to-end verification. The Comparison UI can be developed against two contract-shaped summaries and curves before C03 is complete.

**Read:** [AGENTS.md](AGENTS.md), [state.md](state.md), [decisions.md](decisions.md), [requirements](specs/requirements.md) R3–R6, [design.md](specs/design.md) Comparison, palette, and acceptance checklist, and this plan's data and selection contracts. **Visual references:** V3 and V1.

Build the Comparison route as a complete view of a selected pair. Read both summaries from the shared summary load or through `listRuns()`. Add `getRunMetrics(id)` to Experiment Data, load each curve independently, and keep result and setting rows available as curves load. Add comparison logic to Experiment Analysis and keep chart and settings rendering within the feature. Reuse the C01 empty state.

### Acceptance criteria

- For a valid pair, Run A and Run B use selection order consistently across results, chart, and settings. Higher accuracy and lower loss lead independently, ties are explicit, and accuracy gaps use percentage points. Training duration is shown as a trade-off.
- Compare the raw values before formatting. Missing values display **Unavailable**. Incomplete values are labeled partial, and any leader based on them is labeled provisional. Highlight changed settings without attributing performance to an individual setting.
- The Recharts chart uses the shared percentage axis and **Sampled training step**. Series have distinct text labels and stroke styles. Partial curves stop at their last point.
- With one empty or failed curve, the other remains visible and both summaries remain available. With both curves unavailable, Results and Training settings are still usable. Changing the pair cannot display stale curves from the previous pair.
- An empty or one-run selection shows the empty state. Returning to Home preserves the session pair.

## C05 Verify and deliver the public demo

**Type:** Release and independent review across frontend and data. **Dependencies:** C01–C04. **Blockers:** Access to a deployment target that can serve the production app, GitHub push access, and any applicable fixture redistribution permission.

**Read:** [AGENTS.md](AGENTS.md), [state.md](state.md), [decisions.md](decisions.md), [requirements](specs/requirements.md), the [design acceptance checklist](specs/design.md#design-acceptance-checklist), and the C01–C04 acceptance criteria. **Visual references:** V1–V3.

Run the production build and give a fresh reviewer the local or deployed link and the acceptance criteria. Choose a real pair with a verified trade-off for the interview. Configure Vercel so both route URLs resolve directly, publish the source and app, and update the root `decisions.md` with the actual choices, alternatives, and cuts.

### Acceptance criteria

- From a clean browser session at the public link, the reviewer can browse all runs, rank them, select two, open Comparison, and explain a trade-off using metrics and the curve.
- Both URLs load directly. A valid shared Comparison URL restores the pair on refresh and direct visits. Missing, duplicate, and unknown IDs show a usable recovery state.
- Verify the two-finished-run case, an incomplete run, one failed curve, a failed list request with retry, and keyboard navigation at desktop and narrow widths. Record verification evidence and defects in [state.md](state.md).
- The public GitHub source contains the same revision used for the demo, with root `decisions.md`. Record the deployed URL, commit, demo pair, and a small live-change example in [state.md](state.md).

## Express migration

### C06 Build the read-only Express API

**Type:** Backend. **Depends on:** C02 for fixture validation and response shapes. **Next:** C07.

1. Add an Express entry point in `server/` and a root `npm run dev:api` command. Use `server/data/experiments.json` as the default fixture and retain `COMPAIR_EXPERIMENTS_FILE` for local overrides. The JSON snapshot is the sole data store for this migration.
2. Put fixture loading, validation, and run ID lookup in `server/models/`. Load the fixture once per server instance. Reuse the existing generator’s validation and mapping logic where applicable.
3. Put response shaping and the existing default ranking in `server/services/`. Wire `GET /api/runs` and `GET /api/runs/:id/metrics` in `server/routes/`. Controllers send JSON responses and a JSON `404` for unknown IDs.

**Acceptance:** The list returns all 400 unique runs in the existing default order, with summaries only. A curve returns ascending points and preserves original values, nulls, and partial series. An empty curve returns `200` and `[]`. Missing or invalid fixture data produces a clear server diagnostic. Review the HTTP responses against the fixture, including a finished run, a partial run, and an unknown ID.

### C07 Switch React to the API and remove static generation

**Type:** Frontend integration. **Depends on:** C06. **Next:** C05.

1. Move browser fetch and response validation to `src/api/runs.js`. Use a Vite proxy for local `/api` requests and route `/api/*` to Express in production before the SPA fallback.
2. Update Home to consume the ranked API response. Keep interactive filters, sorting, selection, and retry in React. Provide the metrics fetch for C04 so Comparison can load each curve independently.
3. After the cutover works, remove `src/experiments/`, the generator under `scripts/`, the generation command and build hooks, and the generated `public/data/` output. Update the architecture, API, storage, and local setup docs to match.

**Acceptance:** Verify Home renders all 400 runs and still supports filtering, sorting, selecting two runs, and retrying a failed API request. Confirm `npm run build` succeeds without the server or fixture, and browser data requests go through `/api`. Record the review and test results in [state.md](state.md).

For C05, verify the fixture is included in the server deployment and both API paths return JSON through the production URL. Public release still depends on an approved fixture source.
