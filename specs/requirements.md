# Product requirements for the experiment explorer

**Status** · Draft for product owner review

## Problem and outcome

An ML researcher has 400 training runs and needs to decide which configuration to take forward for evaluation. The app helps them find candidates, compare two runs, and explain their choice using validation results, training duration, and settings. ML engineers and data scientists reviewing a batch of experiments have the same workflow.

The core demo starts on Home with the full dataset and ends on Comparison with enough evidence to explain why one of the selected runs is preferred under a stated criterion.

## Confirmed scope

- Build a React dashboard for the three-hour interview build window.
- Provide exactly two screens, **Home** and **Comparison**, with a shared sidebar containing those two navigation entries.
- Home displays all 400 supplied training runs. Comparison displays any two distinct runs selected from Home.
- Use a compact, dark design with legible text, clearly aligned numbers, and subtle dividers. The [earlier mockup](../run-explorer-preview.html) illustrates comparison content. The two-screen layout governs navigation.

## MVP behavior proposed for review

| ID | Requirement | Acceptance criteria |
| --- | --- | --- |
| R1 | Browse runs on Home | The table makes all 400 runs available, including finished, running, and crashed runs. Each row shows run name, model, status, peak validation accuracy, final validation loss, and training duration. Missing metrics display as **Unavailable**. |
| R2 | Rank candidates | Home initially ranks finished runs by highest peak validation accuracy and displays running and crashed runs afterward. The active ranking is visible. Within each ranking group, missing values sort last and ties use run ID for stable ordering. |
| R3 | Select and navigate | A researcher can select any two distinct rows. **Compare selected** becomes available with two selections and opens Comparison. Attempting a third selection preserves the existing pair and explains how to change it. Returning to Home preserves the pair during the session. Opening Comparison with fewer than two selected runs shows a **Go to runs** action. |
| R4 | Compare outcomes and settings | Comparison identifies both runs and shows status, peak validation accuracy, final validation loss, duration, and training settings side by side. It highlights differing settings and shows the leader or tie for each comparable validation metric. Accuracy differences use percentage points. Duration is presented as a trade-off. |
| R5 | Inspect training curves | One chart overlays available validation accuracy curves, identifies both series, and labels the horizontal axis **Sampled training step**. Partial curves end at their last recorded point. If a curve is missing or fails to load, the comparison retains both summaries and any available curve. |
| R6 | Interpret the evidence | Incomplete runs are identified and their recorded metrics are labeled as partial where applicable. The app describes observed differences between settings and results. |
| R7 | Recover from a load failure | While the run list loads, Home displays a loading state. If it fails, Home explains the failure and offers a retry. Navigation and row selection work with a keyboard and show visible focus. |

## Priorities and open decisions

- The bare minimum is the shared sidebar, the full run table with one ranking, two-run selection, and a comparison with metrics, settings, and one chart. R6 and R7 define behavior within those flows.
- If time permits, add ranking by lowest final validation loss, a status filter, and shareable comparisons. Release priority is the complete browse-to-compare workflow.
- The supplied fixture is sufficient for the draft scope. The product owner has yet to confirm static assets versus the starter API, refresh and share behavior, or a detailed visual reference. Additional datasets, authentication, exports, editing runs, and comparisons of three or more are outside this draft.

## Interview delivery

Submit an accessible deployed app, the GitHub source repository, and a root `decisions.md` that explains key choices and trade-offs. Verify the core demo from the deployed link and prepare a walkthrough and a small live change. The product requirements are ready for review before technical specifications and implementation tickets are finalized.
