# Compair project state and handover

**Phase** · Implementation. C01–C04 and C06 have been verified locally. C07 has an open finding from independent review.

**Next action** · Resolve the C07 API input validation finding and rerun its tests. C05 still requires permission to serve the fixture, an Express HTTPS origin, and deployment access.

## Context for a fresh session

1. Read [AGENTS.md](AGENTS.md), this file, and [decisions.md](decisions.md).
2. Read the [product requirements](specs/requirements.md), [design specification](specs/design.md), and [implementation plan](implementation-plan.md).
3. Check `git status --short --branch`. Preserve existing edits. Open the ticket's exact reading list and visual references before implementing.

**Confirmed:** Problem 4, React, a three-hour target, shared navigation with Home and Comparison, all 400 runs browsable, exactly two runs compared, and a compact dark interface inspired by GitHub and Primer.

**Confirmed additions** · Use the starter data, include shareable comparisons, rank finished then running then crashed by peak validation accuracy within each group, and label incomplete-run leaders provisional. Deploy on Vercel and use Recharts.

**Local stack** · Vite, JavaScript, React Router in history mode, Primer Octicons, TanStack Table, Recharts, Axios, plain CSS, and Express backed by a JSON fixture. Comparison URLs encode Run A and Run B as the `a` and `b` parameters.

## Local development

Use Node.js 24.x. C01 was verified with Node.js 24.13.0 and npm 11.6.2.

- `npm ci --prefix client` installs the locked frontend dependencies.
- `npm ci --prefix server` installs Express dependencies. Place the fixture at `server/data/experiments.json` or set `COMPAIR_EXPERIMENTS_FILE` to its absolute path, then run `npm start --prefix server`.
- `npm run dev --prefix client` starts Vite in a separate terminal.
- `npm run build --prefix client` creates the production build in `client/dist/`.
- `npm run preview --prefix client` serves the production build locally.
- Dev and preview forward `/api` to Express at `http://127.0.0.1:3001` by default. Set `COMPAIR_API_ORIGIN` to override it. The frontend build runs independently of Express and the fixture.
- Set the Vercel project Root Directory to `client` for C05.

**Source repository:** [AYushgupta4387/Compair](https://github.com/AYushgupta4387/Compair), branch `main`. Design, plan, and tracker changes are local as of this handover. **Deployment:** Vercel selected. Deployment pending.

**Data:** The [supplied starter fixture](../../starter-kit/data/experiments.json) was verified locally. It contains 400 unique runs with aligned curve arrays. The source is outside the repository. See [the data spec](specs/database.md) for verification details.

**Visual references:** See V1–V3 in the [plan](implementation-plan.md#visual-reference-index). The [local preview](run-explorer-preview.html) uses illustrative data. The two-screen layout and styling follow [design.md](specs/design.md).

## Ticket tracker

| ID  | Status           | Dependency or next step                                        | Verification evidence                                                                                                    |
| --- | ---------------- | -------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------ |
| C01 | Verified locally | C02 is next                                                    | Clean install, dev startup, production build, and Chromium navigation checks at 1280, 768, and 375 px                    |
| C02 | Verified locally | C03 is next. Remote fixture provisioning remains release work. | Build and HTTP checks passed. All 400 summaries and curves match the source. Repeat generation produced identical bytes. |
| C03 | Verified locally | C04 is next                                                    | Production build and Chromium checks passed for all 400 rows, selection, retry, and responsive scrolling.                |
| C04 | Verified locally | C07 migrates its data requests. | Production build, Chromium acceptance checks, and independent comparison analysis checks passed. |
| C05 | Blocked          | Approved fixture source, deployed Express HTTPS origin, and deployment access | Production routing and public demo checks pending. |
| C06 | Verified locally | C07 | Express response and fixture validation checks passed. |
| C07 | Changes requested | Reject non-string IDs in the client metrics helper and rerun the suite. | Production build, routing configuration, and Chromium acceptance checks passed. One invalid-input contract case failed. |

## Handover updates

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

- **C07 independent review · 2026-12-02.** The frontend build passed with Express stopped and the fixture override set to a missing file. The output contained no static run data. Added [Node contract tests](tests/c07.test.mjs) and [Chromium acceptance checks](tests/c07-browser.mjs). Node checked all 400 summaries and every curve against the fixture, ranking edge cases, invalid fixtures and responses, cancellation, comparison URLs and analysis, and routing configuration. The invalid metrics ID test failed because an array containing a valid ID was coerced into a string and sent as a request. Both packages lack an npm test script. Run the Node suite with `node --test` and the Chromium checks against a built client with `node tests/c07-browser.mjs`. Chromium passed against the local Vite production preview and Express, including a list failure and retry, combined filters, sorting, pointer and keyboard selection, link refresh, a failed curve, invalid pairs, and responsive containment. The module boundaries match the architecture spec. The chart's Run B color differs from the design spec and predates C07. The original plan still describes static data above the Express migration. C05 retains live deployment verification.
