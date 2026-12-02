# Verification

Use the requirements as acceptance criteria. Keep realistic fixture checks separate from deterministic cases for nulls, ties, zero values, inconsistent data, and failures.

| Requirements | Verification                                                                                                                                                                                                                    |
| ------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| R1–R2        | Verify fixture counts and unique IDs, ranking group order, ties, null placement, and raw precision. Check that the usable list exposes all rows and identifies the ranking.                                                     |
| R3           | Test zero, one, two, third attempt, deselection, re-selection, route changes, keyboard operation, and a shared URL opened in a clean browser and refreshed. Check missing, duplicate, and unknown IDs.                          |
| R4–R6        | Verify raw before formatting, metric-specific leaders, ties, percentage-point gaps, partial labels, order, and changed settings. Exercise complete, partial, empty, failed, and stale curve responses. Summaries remain usable. |
| R7–R8        | Simulate list loading, bad JSON, failed request then successful retry, and verify visible feedback. Verify keyboard and focus, contrast and non-color cues, responsive containment, and both direct route URLs.                 |

For unit checks, cover analysis and any fixture transformation. For integration, exercise screen state transitions using controlled responses. For end-to-end and manual verification, use the production build with the real dataset and a verified trade-off pair. Verify the deployed app from a clean browser and compare the deployed revision to the GitHub source.

Done means all P0 criteria pass with evidence, the full test suite passes, module boundary and error behavior checks pass, and a fresh reviewer has assessed realistic and failure paths where practical. Record any outstanding defect or unverified case in [state.md](../state.md). Retest after fixes.
