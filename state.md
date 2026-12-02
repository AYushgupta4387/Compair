# Compair project state and handover

**Phase** · Implementation. C01–C04, C06, and C07 have been verified locally.

**Next action** · Run the production browser acceptance checks for C05.

## Context for a fresh session

1. Read [AGENTS.md](AGENTS.md), this file, and [decisions.md](decisions.md).
2. Read the [product requirements](specs/requirements.md), [design specification](specs/design.md), and [implementation plan](implementation-plan.md).
3. Check `git status --short --branch`. Preserve existing edits. Open the ticket's exact reading list and visual references before implementing.

**Confirmed:** Problem 4, React, a three-hour target, shared navigation with Home and Comparison, all 400 runs browsable, exactly two runs compared, and a compact dark interface inspired by GitHub and Primer.

**Confirmed additions** · Use the starter data, include shareable comparisons, rank finished then running then crashed by peak validation accuracy within each group, and label incomplete-run leaders provisional. Use Recharts and run the demo locally.

**Local stack** · Vite, JavaScript, React Router in history mode, Recharts, Fetch, plain CSS, and Express backed by a JSON fixture. Comparison URLs encode Run A and Run B as the `a` and `b` parameters.

## Local development

Use Node.js 24.x. C01 was verified with Node.js 24.13.0 and npm 11.6.2.

- `npm ci --prefix client` installs the locked frontend dependencies.
- `npm ci --prefix server` installs Express dependencies. Place the fixture at `server/data/experiments.json` or set `COMPAIR_EXPERIMENTS_FILE` to its absolute path, then run `npm start --prefix server`.
- `npm run dev --prefix client` starts Vite in a separate terminal.
- `npm run build --prefix client` creates the production build in `client/dist/`.
- `npm run preview --prefix client` serves the production build locally.
- Dev and preview forward `/api` to Express at `http://127.0.0.1:3001` by default. The frontend build runs independently of Express and the fixture.

**Source repository:** [AYushgupta4387/Compair](https://github.com/AYushgupta4387/Compair), branch `main`. **Deployment:** [Compair production](https://compair-gold.vercel.app/) serves commit `f091ab2`.

**Data:** The [supplied starter fixture](../../starter-kit/data/experiments.json) was verified locally. It contains 400 unique runs with aligned curve arrays. The source is outside the repository. See [the data spec](specs/database.md) for verification details.

**Visual references:** See V1–V3 in the [plan](implementation-plan.md#visual-reference-index). The [local preview](run-explorer-preview.html) uses illustrative data. The two-screen layout and styling follow [design.md](specs/design.md).

## Ticket tracker

| ID  | Status           | Dependency or next step                                        | Verification evidence                                                                                                    |
| --- | ---------------- | -------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------ |
| C01 | Verified locally | C02 is next                                                    | Clean install, dev startup, production build, and Chromium navigation checks at 1280, 768, and 375 px                    |
| C02 | Verified locally | C03 is next. Remote fixture provisioning remains release work. | Build and HTTP checks passed. All 400 summaries and curves match the source. Repeat generation produced identical bytes. |
| C03 | Verified locally | C04 is next                                                    | Production build and Chromium checks passed for all 400 rows, selection, retry, and responsive scrolling.                |
| C04 | Verified locally | C07 migrates its data requests. | Production build, Chromium acceptance checks, and independent comparison analysis checks passed. |
| C05 | Deployed | Production browser acceptance checks remain | Vercel reports Ready. Home and direct Comparison return the app, and both API paths return JSON through Vercel. |
| C06 | Verified locally | C07 | Express response and fixture validation checks passed. |
| C07 | Verified locally | C05 release | Fixture-independent build, all seven Node checks, and Chromium acceptance checks passed. |

## Handover updates

- **C05 frontend deployment · 2026-12-02.** The GitHub push automatically deployed `f091ab2` to the Vercel `compair` project. Verified HTTP 200 for Home and a direct Comparison link, 400 summaries through `/api/runs`, and 200 samples each for `run-0332` and `run-0001`. The same revision was also Ready on the existing `compair-one` project. Production browser interaction and failure-state checks remain.

- **C05 Vercel routing · 2026-12-02.** Pushed `d776a8c` to `main`. The Vercel configuration in `client/` forwards `/api/*` to Render and serves the app for direct Comparison links. The local Vite production build passed. The next step is to deploy the `client` directory on Vercel and verify the public Comparison route and both API endpoints. Vercel MCP tools were unavailable in the current session.

- **C05 Render API verification · 2026-12-02.** Set `HOST=0.0.0.0` on the [Compair Render service](https://dashboard.render.com/web/srv-dc7uuo3rjlhs73d6f8rg). The redeploy of `8ba990c` went live. HTTPS checks returned HTTP 200 JSON for `/api/runs` (400 summaries) and `/api/runs/run-0332/metrics` (200 samples). The next step for a public demo is frontend deployment and end-to-end verification against this API.

- **C07 review follow-up · 2026-12-02.** Confirmed the existing string guard rejects non-string IDs before sending a request. Matched Run B's chart color to the design specification, clarified the Express migration in the plan, and recorded the verification results. The fixture-independent production build, all seven Node checks, Chromium regression checks, and `git diff --check` passed.
- **C05 demo preparation · 2026-12-02.** Local comparison pair `/comparison?a=run-0332&b=run-0081` uses two finished runs with 200 samples each. Run A reaches 81.84% peak validation accuracy with 0.2091 final validation loss in 70 minutes. Run B reaches 80.61% with 0.2152 loss in 47 minutes. Run A gains 1.23 percentage points, while Run B takes 23 minutes less. Verify the pair again at the public URL during release.

- **Repository README and verification · 2026-12-02.** Added root setup, API, and deployment documentation and reviewed it against the current client and server configuration. The client production build and all seven C07 tests passed against the starter fixture after tightening metrics requests to reject non-string run IDs. C05 remains the next release task.

- **App directories · 2026-12-02.** Moved the Vite app, npm package, and Vercel configuration into `client/`. Express remains in `server/`. The client production build passed. Verified all 400 fixture summaries, a metrics lookup, and the Vite proxy and Vercel rewrite configuration. Both processes started, but the sandbox denied loopback HTTP requests. C05 remains next, including setting the Vercel Root Directory to `client` and verifying deployed routing.

- **Axios integration · 2026-12-02.** Moved summary and curve requests in `src/experiments/data.js` to one Axios client. The production build and transport checks passed for fixture reads, base paths, empty curves, HTTP failure and retry, cache revalidation, malformed JSON, schema validation, and in-flight cancellation. The next release or Express integration task remains as listed above.

Update the row when work begins, blocks, enters review, or passes verification. Record the date, ticket, changed files or commit, commands or manual checks with outcomes, independent review findings, and the next concrete action. A blocked entry should name the missing dependency or decision. Link durable evidence from the row when available.

- **C01 · 2026-12-02.** Added the Vite app, responsive shared shell, and both route views. The shell exposes `selectedRunIds`, `toggleRun(id)`, and `selectionLimitReached` through the route outlet. The Home table will consume them in C03. Verified direct local loads, active link semantics, keyboard focus, browser Back/Forward, empty-state recovery, and no horizontal overflow at the three design widths. The Vercel rewrite is part of release work.
- **C01 independent review.** No functional defects found in the shell, routes, responsive styles, or selection logic. The runtime and commands requested by the reviewer are recorded above.
- **C02 · 2026-12-02.** Added the fixture generator and npm hooks. Verified counts and status distribution, deterministic bytes, omitted dropout, partial curves, null and zero preservation, and diagnostic failures for duplicate IDs, unsupported statuses, and misaligned columns. Both dev and production preview served the run list and a per-run curve as HTTP 200 JSON. Independent review checked the mapping and build hooks and flagged null handling and snapshot replacement. The generator now preserves null curve values and updates files after full validation without deleting the entire prior output directory.
- **C03 · 2026-12-02.** Home loads and validates summaries, ranks all 400 runs, shows loading and retry states, and passes selection through the shared shell. Chromium verified the full ranking, labels, keyboard and pointer selection, third-attempt feedback, pair preservation, and sticky headers at 1280, 768, and 375 px. Delayed, empty, HTTP error, malformed JSON, and invalid schema responses recovered on retry. Independent ranking checks covered ties, zero, null, and input immutability. Review feedback on contrast, retry cache revalidation, and scroll padding was addressed. Comparison currently renders its C01 placeholder with pair rendering and shared links assigned to C04.
- **Release handoff:** Fill in the public app URL, source revision, verified demo pair, live-change example, and any remaining defects after C05.
- **C03 follow-up.** Home uses TanStack Table for status and model filters and column sorting. Verified combined filters, result counts, zero-match recovery, selection retention, keyboard sorting, both metric directions, unavailable values last, and reset at 1280 and 375 px. Independent review confirmed the row model and flagged mobile touch targets and hidden-selection guidance, which were addressed.
- **C03 UI fixes.** Centered the Select header above its checkboxes and moved the selection limit guidance into a dismissible toast. Chromium verified alignment, viewport fit, dismissal, and repeat attempts at 1280 and 375 px.
- **C03 toast visibility.** Moved the selection warning to a top-center overlay mounted outside the table layout. Chromium confirmed the message was foreground-visible after scrolling to the last run at 1280 × 720 and 375 × 430.
- **C04 · 2026-12-02.** Implemented results, settings, and independently loaded Recharts series in `src/features/comparison/`. Added raw metric analysis and URL parsing in `src/experiments/`, and connected Home and the shared shell to ordered comparison links. The production build passed and Chromium verified selection retention, shared-link refresh, two rendered series, partial and unavailable curves, malformed links, summary retry, and contained scrolling at 1280, 768, and 375 px. An independent analysis check covered near-equal raw values, ties, zero, missing values, setting differences, and URL order. Reviewed curve request cancellation and keyed remounts for pair changes. Comparison text, focus, and button boundaries passed contrast calculations against their surfaces.
- **C06 · 2026-12-02 · Verified locally.** Added the standalone Express API under `server/` with its own npm package and ignored local fixture. Use `npm start --prefix server` so frontend and root build tooling stay independent. Reviewed the route, controller, service, and model against the API contract. Local HTTP checks matched all 400 ranked summaries and finished and partial curves against the source, and verified empty curves, preserved zeros and nulls, and the JSON 404. Startup checks rejected a missing fixture, duplicate IDs, and misaligned metric arrays. C07 is the next migration ticket when frontend integration is requested. Public release still requires an approved fixture source.

- **C06 CORS follow-up.** Applied Express CORS middleware to the read-only API. Local HTTP checks passed for both default Vite origins, the FRONTEND_ORIGIN override, unlisted origins, JSON 404 responses, and GET preflight. C07 remains the next migration ticket.

- **C06 server structure follow-up.** Matched the CompleteGPT reference with a direct Express entry point, one router export, and named controllers. Kept the JSON model and service. Local HTTP checks passed for all 400 ranked summaries, finished and partial curves, JSON 404, and CORS preflight. Startup still reports a missing fixture. C07 remains the next migration ticket.

- **C07 · 2026-12-02.** Moved Axios requests to `src/api/runs.js`. Home uses the Express ranking and Comparison loads each curve from the API. Removed static generation. `npm run build` passed with Express stopped and the fixture override pointing to a missing file. The build contained no generated data. A separate contract check compared all ranked summaries and one curve per status against the fixture. Chromium against the production preview verified all 400 rows in API order, combined filters, duration sorting, pointer and keyboard selection, retry after HTTP 503, both curves, and comparison refresh. Browser data requests used `/api`.
- **C07 routing review.** Verified that the Vercel configuration emits the external API rewrite before the Comparison fallback. The Express listener keeps its loopback default and accepts a `HOST` override for deployment. C05 must verify the live routing with the approved fixture and deployed Express origin.

- **C07 independent review · 2026-12-02.** The frontend build passed with Express stopped and the fixture override set to a missing file. The output contained no static run data. Node checked all 400 summaries and every curve against the fixture, ranking edge cases, invalid fixtures and responses, cancellation, comparison URLs and analysis, and routing configuration. The invalid metrics ID test failed because an array containing a valid ID was coerced into a string and sent as a request. Chromium passed against the local Vite production preview and Express, including a list failure and retry, combined filters, sorting, pointer and keyboard selection, link refresh, a failed curve, invalid pairs, and responsive containment. The module boundaries match the architecture spec. The chart's Run B color differs from the design spec and predates C07. The original plan still describes static data above the Express migration. C05 retains live deployment verification.


- **C03/C04 component refactor · 2026-12-02.** Added Home and Comparison feature entry points and extracted their table, toolbar, toast, and comparison presentation components. Split the Home styles at the table rules to keep each feature file within 200 lines. The Vite production build, feature structure and line-count checks, stylesheet and chart source comparisons, and comparison edge-case assertions passed. Reviewed route imports, selection and retry wiring, and the lazy chart import. Browser interaction was not rerun. C05 remains the next release task.

- **Client MVP simplification · 2026-12-02.** Consolidated client source from 20 files and 1,676 lines to 12 files and 728 lines. Replaced Axios and TanStack Table with Fetch and native table sorting and filtering. Removed icon and toast UI in favor of labels and inline selection guidance. The production build, request and share-link checks, and Chromium smoke test passed against the starter fixture. Chromium covered 400 rows, sorting, filtering and reset, the two-run limit, results and settings, both curves, direct-link refresh, selection restoration, invalid-link recovery, and 375 px layout. C05 release verification remains pending.

- **Local demo · 2026-12-02.** Removed the Vercel configuration and pinned the Vite API proxy to the default local Express listener. The client build and both Vite proxy configuration checks passed.

- **Home table and toast · 2026-12-02.** Restored TanStack Table sorting and filtering plus the dismissible selection-limit toast. The client build passed. Chromium verified the 400-row table, sorting, filtering and reset, the two-run limit, toast fit at 375 px, dismissal, and repeat warning. The demo remains local.

- **Home clear selection · 2026-12-02.** Added a toolbar button that clears visible and filtered-out selections and dismisses the selection-limit warning. The production build and Chromium checks passed for clearing one run and a filtered pair, preserving filters, and disabling comparison after clearing. The next step is the local submission demo.

- **C04 Results alignment · 2026-12-02.** Right-aligned both run headings and status cells with the numeric values in Results. The production build and diff checks passed. Browser rendering was not rechecked. Next step is the local submission demo.
