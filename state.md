# Compair project state and handover

**Phase** · Specification review. An earlier implementation-plan draft exists. No implementation ticket has started.

**Next action** · The product owner reviews [the specifications](specs/overview.md) and [open questions](specs/open-questions.md). After approval, reconcile the existing plan with the approved specs before implementation.

## Context for a fresh session

1. Read [AGENTS.md](AGENTS.md), this file, and [decisions.md](decisions.md).
2. Read the [product requirements](specs/requirements.md), [design specification](specs/design.md), and [implementation plan](implementation-plan.md).
3. Check `git status --short --branch`. Preserve existing edits. Open the ticket's exact reading list and visual references before implementing.

**Confirmed:** Problem 4, React, a three-hour target, shared navigation with Home and Comparison, all 400 runs browsable, exactly two runs compared, and a compact dark interface inspired by GitHub and Primer.

**Confirmed additions** · Use the starter data, include shareable comparisons, rank finished then running then crashed by peak validation accuracy within each group, and label incomplete-run leaders provisional. Deploy on Vercel and use Recharts.

**Proposed** · Vite, static JSON delivery, and ordered URL query parameters for the pair. Extra rankings and filters are optional.

**Source repository:** [AYushgupta4387/Compair](https://github.com/AYushgupta4387/Compair), branch `main`. Design, plan, and tracker changes are local as of this handover. **Deployment:** Vercel selected. Deployment pending.

**Data:** The [supplied starter fixture](../../starter-kit/data/experiments.json) was verified locally. It contains 400 unique runs with aligned curve arrays. The source is outside the repository. See [the data spec](specs/database.md) for verification details.

**Visual references:** See V1–V3 in the [plan](implementation-plan.md#visual-reference-index). The [local preview](run-explorer-preview.html) uses illustrative data. The two-screen layout and styling follow [design.md](specs/design.md).

## Ticket tracker

| ID | Status | Dependency or next step | Verification evidence |
| --- | --- | --- | --- |
| C01 | Not started | Begin when implementation is requested | Pending |
| C02 | Not started | C01. Supplied fixture verified | Pending |
| C03 | Not started | C01 and C02 | Pending |
| C04 | Not started | C01–C03 for integration | Pending |
| C05 | Not started | C01–C04 and deployment access | Pending |

## Handover updates

Update the row when work begins, blocks, enters review, or passes verification. Record the date, ticket, changed files or commit, commands or manual checks with outcomes, independent review findings, and the next concrete action. A blocked entry should name the missing dependency or decision. Link durable evidence from the row when available.

- **Planning handoff:** Requirements, design, ticket sequence, data contract, and acceptance criteria are documented. Implementation and release checks are pending.
- **Release handoff:** Fill in the public app URL, source revision, verified demo pair, live-change example, and any remaining defects after C05.
