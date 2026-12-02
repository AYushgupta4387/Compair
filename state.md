# Compair project state and handover

**Phase** · Implementation. C01 and C02 have been verified locally.

**Next action** · C03 is next. Build Home's browse, ranking, and selection flow against the generated run list.

## Context for a fresh session

1. Read [AGENTS.md](AGENTS.md), this file, and [decisions.md](decisions.md).
2. Read the [product requirements](specs/requirements.md), [design specification](specs/design.md), and [implementation plan](implementation-plan.md).
3. Check `git status --short --branch`. Preserve existing edits. Open the ticket's exact reading list and visual references before implementing.

**Confirmed:** Problem 4, React, a three-hour target, shared navigation with Home and Comparison, all 400 runs browsable, exactly two runs compared, and a compact dark interface inspired by GitHub and Primer.

**Confirmed additions** · Use the starter data, include shareable comparisons, rank finished then running then crashed by peak validation accuracy within each group, and label incomplete-run leaders provisional. Deploy on Vercel and use Recharts.

**Local stack** · Vite, JavaScript, React Router in history mode, Primer Octicons, plain CSS, and generated static JSON. Ordered URL query parameters for the pair remain proposed. Extra rankings and filters are optional.

## Local development

Use Node.js 24.x. C01 was verified with Node.js 24.13.0 and npm 11.6.2.

- `npm ci` installs the locked dependencies.
- `npm run dev` starts Vite.
- `npm run build` creates the production build in `dist/`.
- `npm run preview` serves the production build locally.
- Dev and build generate data from `COMPAIR_EXPERIMENTS_FILE` when set. Otherwise they look for `data/experiments.json` and then the sibling starter-kit fixture.

**Source repository:** [AYushgupta4387/Compair](https://github.com/AYushgupta4387/Compair), branch `main`. Design, plan, and tracker changes are local as of this handover. **Deployment:** Vercel selected. Deployment pending.

**Data:** The [supplied starter fixture](../../starter-kit/data/experiments.json) was verified locally. It contains 400 unique runs with aligned curve arrays. The source is outside the repository. See [the data spec](specs/database.md) for verification details.

**Visual references:** See V1–V3 in the [plan](implementation-plan.md#visual-reference-index). The [local preview](run-explorer-preview.html) uses illustrative data. The two-screen layout and styling follow [design.md](specs/design.md).

## Ticket tracker

| ID  | Status           | Dependency or next step                                        | Verification evidence                                                                                                    |
| --- | ---------------- | -------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------ |
| C01 | Verified locally | C02 is next                                                    | Clean install, dev startup, production build, and Chromium navigation checks at 1280, 768, and 375 px                    |
| C02 | Verified locally | C03 is next. Remote fixture provisioning remains release work. | Build and HTTP checks passed. All 400 summaries and curves match the source. Repeat generation produced identical bytes. |
| C03 | Not started      | C01 and C02                                                    | Pending                                                                                                                  |
| C04 | Not started      | C01–C03 for integration                                        | Pending                                                                                                                  |
| C05 | Not started      | C01–C04 and deployment access                                  | Pending                                                                                                                  |

## Handover updates

Update the row when work begins, blocks, enters review, or passes verification. Record the date, ticket, changed files or commit, commands or manual checks with outcomes, independent review findings, and the next concrete action. A blocked entry should name the missing dependency or decision. Link durable evidence from the row when available.

- **C01 · 2026-12-02.** Added the Vite app, responsive shared shell, and both route views. The shell exposes `selectedRunIds`, `toggleRun(id)`, and `selectionLimitReached` through the route outlet. The Home table will consume them in C03. Verified direct local loads, active link semantics, keyboard focus, browser Back/Forward, empty-state recovery, and no horizontal overflow at the three design widths. The Vercel rewrite is part of release work.
- **C01 independent review.** No functional defects found in the shell, routes, responsive styles, or selection logic. The runtime and commands requested by the reviewer are recorded above.
- **C02 · 2026-12-02.** Added the fixture generator and npm hooks. Verified counts and status distribution, deterministic bytes, omitted dropout, partial curves, null and zero preservation, and diagnostic failures for duplicate IDs, unsupported statuses, and misaligned columns. Both dev and production preview served the run list and a per-run curve as HTTP 200 JSON. Independent review checked the mapping and build hooks and flagged null handling and snapshot replacement. The generator now preserves null curve values and updates files after full validation without deleting the entire prior output directory.
- **Release handoff:** Fill in the public app URL, source revision, verified demo pair, live-change example, and any remaining defects after C05.
