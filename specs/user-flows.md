# User flows

## U1 · Browse and shortlist

The researcher opens Home. A loading state precedes the ranked table (R1–R2). The researcher can inspect completed and incomplete runs, rank by the displayed default criterion, and check any two distinct rows (R3, R6). The count updates as each box changes. With two selected, **Compare selected** opens Comparison. A third attempt keeps the original pair and prompts the researcher to deselect one. If the list fails, **Retry** fetches it again (R7). An unexpected empty list shows an empty state and offers a retry under the proposed contract.

## U2 · Compare and decide

With two valid selections, the researcher sees aligned results, validation accuracy curves, and settings in selection order (R4–R6). They identify a leader, tie, or unavailable outcome for each validation metric and use duration and settings to explain the choice. Results and settings stay visible if one or both curves are empty or fail. An available curve remains usable. A partial curve ends at its last sample. Home retains the pair during route navigation so the researcher can change it (R3).

With zero or one selection, Comparison offers **Go to runs**. Copying the Comparison URL shares the ordered pair. The recipient or a refresh restores that pair after the run list loads. An incomplete, duplicate, or unknown pair shows **Go to runs**.

```mermaid
flowchart LR
    Home["Home"] --> Pair{"Two runs selected?"}
    Pair -->|Yes| Compare["Comparison"]
    Pair -->|No| Empty["Select two runs"]
    Empty --> Home
    Compare --> Home
```
