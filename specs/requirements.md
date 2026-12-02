# Product requirements for the experiment explorer

**Status** · Confirmed scope with proposed P0 behavior for product owner review

## Problem and outcome

An ML researcher has 400 training runs and needs to decide which configuration to take forward for evaluation. The app helps them find candidates, compare two runs, and explain their choice using validation results, training duration, and settings. ML engineers and data scientists reviewing a batch of experiments have the same workflow.

The core demo starts on Home with the full dataset and ends on Comparison with enough evidence to explain why one of the selected runs is preferred under a stated criterion.

## Confirmed scope

- Build a React dashboard for the three-hour interview build window.
- Provide exactly two screens, **Home** and **Comparison**, with a shared sidebar containing those two navigation entries.
- Home displays all 400 supplied training runs. Comparison displays any two distinct runs selected from Home.
- Use a compact, dark design with legible text, clearly aligned numbers, and subtle dividers. The [earlier mockup](../run-explorer-preview.html) illustrates comparison content. The two-screen layout governs navigation.

## P0 · Essential behavior proposed for review

| ID  | Requirement                      | Acceptance criteria                                                                                                                                                                                                                                                                                                                                                                                                                                                                                       |
| --- | -------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| R1  | Browse runs on Home              | The table makes all 400 runs available, including finished, running, and crashed runs. Each row shows run name, model, status, peak validation accuracy, final validation loss, and training duration. Missing metrics display as **Unavailable**.                                                                                                                                                                                                                                                        |
| R2  | Rank candidates                  | Home initially ranks finished runs by highest peak validation accuracy and displays running and crashed runs afterward. The active ranking is visible. Within each ranking group, missing values sort last and ties use run ID for stable ordering.                                                                                                                                                                                                                                                       |
| R3  | Select and navigate              | A researcher can select any two distinct rows. **Compare selected** becomes available with two selections and opens Comparison. Attempting a third selection preserves the existing pair and explains how to change it. Returning to Home preserves the pair during the session. A valid shared URL restores the ordered pair on direct visit and refresh. A URL with an invalid, duplicate, or incomplete pair shows recovery with **Go to runs**. Comparison without a pair offers the same navigation. |
| R4  | Compare outcomes and settings    | Comparison identifies both runs and shows status, peak validation accuracy, final validation loss, duration, and training settings side by side. It highlights differing settings and shows the leader or tie for each comparable validation metric. Accuracy differences use percentage points. Duration is presented as a trade-off.                                                                                                                                                                    |
| R5  | Inspect training curves          | One chart overlays available validation accuracy curves, identifies both series, and labels the horizontal axis **Sampled training step**. Partial curves end at their last recorded point. If a curve is empty or fails to load, the comparison retains both summaries and any available curve. Responses from an earlier pair cannot change the current view.                                                                                                                                           |
| R6  | Interpret the evidence           | Incomplete runs and their interim values are identified. Leaders derived from those values are labeled provisional. The app describes observed differences between settings and results.                                                                                                                                                                                                                                                                                                                  |
| R7  | Recover from a load failure      | While the list loads, show a loading state. An empty list shows an empty state. Both empty and failed list reads offer Retry, which requests the list again.                                                                                                                                                                                                                                                                                                                                              |
| R8  | Operate across supported layouts | Navigation and row selection work with a keyboard and show visible focus. Both URLs load directly. Wide tables scroll within their containers. Follow the [design verification checklist](design.md#design-acceptance-checklist).                                                                                                                                                                                                                                                                         |

## Preconditions and non-functional expectations

- R1–R2 consume the decoded list. R3 consumes IDs from that list and produces an ordered pair of at most two distinct runs. R4–R6 require two resolvable summaries and use curves only for R5. See [data flows](data-flows.md) and [storage](database.md) for inputs and validation.
- Load summaries separately from curves. Request curves for the selected pair only, and keep results available during a curve failure. This supports the supplied dataset without numeric latency or scale targets.
- Use read-only public demo data permitted for publication. The app requires no accounts or personal data. Offline operation is outside scope. See [constraints](constraints.md) for deployment and privacy.

## Home sorting and filtering

Filter by status and model, separately or together. Sort by run name, peak validation accuracy, final validation loss, or training duration. A manual sort applies across the visible rows. Unavailable metrics sort last in either direction. Show the filtered count and a no-match state. **Reset view** clears filters and restores the status-first default ranking. Selection persists when filtering hides a selected row.

## Deferred

- **P2** · Additional datasets, authentication, exports, editing runs, and comparisons of three or more are outside this build.

## Interview delivery

Submit a deployed app, the GitHub source repository, and a root `decisions.md` that explains key choices and trade-offs. Verify the core demo from the deployed link and prepare a walkthrough and a small live change. Resolve the [open questions](open-questions.md) before finalizing the affected contracts.
