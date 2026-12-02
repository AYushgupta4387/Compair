# Compair design specification

Compair is a dark workspace for reviewing training experiments. Use GitHub's product UI as the design reference, especially the Actions run list, Issues, and Compare. Apply their density, hierarchy, and interaction patterns to Compair's own navigation, data, and wordmark. This specification covers appearance and interaction. The [product requirements](requirements.md) define feature scope.

## Screen overview

| Screen     | Content and actions                                                                                                | State coverage                                                                                             |
| ---------- | ------------------------------------------------------------------------------------------------------------------ | ---------------------------------------------------------------------------------------------------------- |
| Home       | Shared navigation, dataset count, active ranking, selection count, Compare selected, and a semantic metrics table. | Loading, empty, failure with Retry, selected rows, third selection guidance, partial and unavailable data. |
| Comparison | Same navigation, named pair, Results, Validation accuracy, and Training settings.                                  | No pair with Go to runs, two complete runs, a partial run, one or both unavailable curves.                 |

## Design language and visual identity

| Reference                                                                                           | Pattern to adopt in Compair                                                                                                                            |
| --------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------ |
| [GitHub Actions](https://github.com/primer/react/actions)                                           | Pair a quiet sidebar with a dense list that leads with the run identity and makes status easy to scan. Use this as the Home reference.                 |
| [GitHub Issues](https://github.com/primer/react/issues)                                             | Keep the list controls, selection affordances, and repeated rows visually related. Separate rows with thin rules and reserve color for useful signals. |
| [GitHub repository view](https://github.com/primer/react)                                           | Use compact headers, modestly rounded containers, smaller secondary metadata, and a restrained action hierarchy.                                       |
| [GitHub Compare](https://docs.github.com/en/pull-requests/how-tos/commit-changes/comparing-commits) | Establish which two entities are being compared before presenting the differences. Give both runs equal visual weight and align corresponding values.  |

- Use a plain **Compair** wordmark at the top of the rail. Use 16 px [Octicons](https://primer.style/octicons/) for navigation, sorting, and statuses. Pair icons with text where the meaning matters.
- Use flat surfaces, fine horizontal dividers, left-aligned headings, and dense rows. A panel should group a tool or a related set of data.
- Keep page titles literal and use sentence case in labels, for example **Training runs**, **Peak validation accuracy**, and **Compare selected**.
- Omit gradients, glass effects, neon highlights, oversized hero text, decorative badges, and dashboard KPI tiles. Reserve visual emphasis for the selection, active ranking, and differences between the two runs.

## Colour palette

These are Compair's fixed dark-theme values. The role names follow Primer's semantic approach and the hex values are the project's design targets. [Primer color usage](https://primer.style/product/getting-started/foundations/color-usage/) · [Primer color primitives](https://primer.style/product/primitives/color/)

| Role                         | Value                             | Application                                                                      |
| ---------------------------- | --------------------------------- | -------------------------------------------------------------------------------- |
| Canvas                       | `#0D1117`                         | Main background, table body, chart plot                                          |
| Subtle surface               | `#151B23`                         | Table header, panel header, secondary controls                                   |
| Hover surface                | `#212830`                         | Hovered navigation items, rows, and secondary buttons                            |
| Divider                      | `#30363D`                         | Decorative row separators and panel borders                                      |
| Control outline              | `#6E7681`                         | Unchecked checkbox and input boundaries where the outline identifies the control |
| Default text                 | `#F0F6FC`                         | Headings, run names, and primary metric values                                   |
| Secondary text               | `#9198A1`                         | Supporting metadata, inactive icons, and chart labels                            |
| Interactive accent           | `#58A6FF`                         | Links, focus rings, selected checkboxes, and current navigation marker           |
| Selected surface             | `#14243A`                         | Selected rows and current navigation item                                        |
| Primary fill / hover         | `#238636` / `#1F7730`             | **Compare selected** with `#FFFFFF` text in both states                          |
| Finished / running / crashed | `#3FB950` / `#D29922` / `#F85149` | Status icons and labels paired with explicit text                                |
| Run A / Run B                | `#58A6FF` / `#BC8CFF`             | Solid and dashed comparison lines, respectively                                  |

Use the selected surface together with a checked box or active nav marker. Use status hues on compact labels and icons. Use neutral text and explicit leader or tie labels for metric outcomes. Keep chart identity stable across the header, legend, and curves.

## Typography

Use `-apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif`. Use the system monospace stack for run IDs and configuration values such as learning rates. Use tabular figures in all aligned numeric columns. [Primer typography](https://primer.style/product/getting-started/foundations/typography/)

| Role                                 | Size / line height | Weight                                            |
| ------------------------------------ | ------------------ | ------------------------------------------------- |
| Wordmark                             | 16 / 24 px         | 600                                               |
| Page heading                         | 24 / 32 px         | 600                                               |
| Section heading                      | 16 / 24 px         | 600                                               |
| Navigation, controls, and row values | 14 / 20 px         | 400, with 600 for emphasized labels and run names |
| Metadata, statuses, and chart ticks  | 12 / 16 px         | 400 or 500                                        |

Right-align accuracy, loss, and duration. Show accuracy to two decimal places as a percentage, loss to four decimals, and duration in minutes. Show accuracy differences in percentage points. Calculate ordering and differences from source values before formatting. Preserve leading zeros in run IDs. Use **Unavailable** for missing values.

## Layout and spacing

- Use a 4 px spacing grid. Use 4 px between related inline elements, 8 px between icons and labels or adjacent controls, 12–16 px within groups, and 24 px between page sections.
- At 1024 px and wider, use a 224 px sidebar and a flexible main region with 24 px padding. The sidebar spans the viewport height and has a 1 px right divider. Left-align the content.
- From 768 to 1023 px, use a 184 px sidebar and 16 px main padding. In both desktop layouts the main region must shrink within the viewport.
- Below 768 px, move the shared navigation above the main content as two visible links. Use 16 px main padding. Let wide data tables scroll within their containers and stack comparison sections vertically. Keep the whole page free of horizontal overflow.
- Use 1 px borders and 6 px corner radii on controls, 8 px radii on bordered panels, and no resting shadows. Use 12 px horizontal cell padding and target a 44 px minimum row height at desktop.
- Keep the Home table header visible during vertical navigation through the runs. Keep its columns aligned while the table scrolls horizontally.

[Primer layout](https://primer.style/product/getting-started/foundations/layout/) · [Primer responsive guidance](https://primer.style/product/getting-started/foundations/responsive/) · [Primer size primitives](https://primer.style/product/primitives/size/)

## Navigation

- The shared sidebar has exactly two destinations. **Home** opens `/` and **Comparison** opens `/comparison`. Use 36 px navigation rows with a 16 px icon, an 8 px gap, and full text labels.
- Give the current item medium or semibold text, the selected surface, and a slim accent marker at its leading edge. Set `aria-current="page"`. Keep hover and keyboard focus visually distinct from the current state.
- Home's **Compare selected** action opens Comparison with the current pair. Use the sidebar or a **Go to runs** link to return. Preserve the pair during navigation.
- Keep Comparison available without a selected pair. Its empty state says **Select two runs to compare** and offers **Go to runs**.

[Primer navigation patterns](https://primer.style/product/ui-patterns/navigation/) · [NavList](https://primer.style/product/components/nav-list/) · [Empty states](https://primer.style/product/ui-patterns/empty-states/)

## Buttons and input fields

| Control          | Appearance and behavior                                                                                                                                                                                                                                    |
| ---------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Primary button   | 32 px minimum height, 12 px horizontal padding, 6 px radius, and a semibold label. Use the green primary fill for **Compare selected** once two runs are checked. Before then, show the disabled state and keep the selection count visible beside it.     |
| Secondary button | Neutral fill and visible boundary. Use for **Retry** and other supporting actions. Use the hover surface on pointer hover.                                                                                                                                 |
| Text link        | Accent text with a visible underline on hover or focus. Use a link when the action navigates to a screen.                                                                                                                                                  |
| Row checkbox     | Native checkbox with a 16 px visual mark and a larger cell target. Give it an accessible name such as **Select lucky-panda-399**. On a third attempt, preserve the existing pair and show **Deselect a run to choose another** beside the selection count. |
| Input or select  | If a ranking picker or optional filter is included, use a native control with a visible label, 32 px minimum height, 6 px radius, subdued fill, and visible outline. Use hint text for examples and label the field independently.                         |

Use a visible 2 px focus ring with a 2 px offset. On touch layouts, give controls roughly 44 px targets. Use text or an accessibility label for icon-only controls. Keep actions in sentence case and use one primary action per toolbar. [Primer Button](https://primer.style/product/components/button/) · [TextInput](https://primer.style/product/components/text-input/) · [Checkbox](https://primer.style/product/components/checkbox/)

## Cards and components

### Home

1. Start with **Training runs** and a compact count showing the dataset size. Keep the title and count visible without a separate summary card.
2. Put the active ranking, **0 of 2 selected** counter, and **Compare selected** button in a compact toolbar attached to the table. On narrow screens, allow the controls to wrap in reading order.
3. Render one bordered table. Columns are selection, run, model, status, peak validation accuracy, final validation loss, and training duration. Keep numeric headers and cells right-aligned. Use an arrow and an accessible sort state to identify the ranked column.
4. Give selected rows a subtle blue background and a visible checkmark. Use a lighter neutral hover on other rows. Show status with a small icon plus **Finished**, **Running**, or **Crashed**. Label partial metrics where they appear.
5. Use a loading state within the table area and a concise inline error with **Retry** if the list cannot load.

[Primer DataTable](https://primer.style/product/components/data-table/) · [StateLabel](https://primer.style/product/components/state-label/)

### Comparison

1. Start with **Run comparison** and the two run names. The current address can be shared and restores both runs. Assign Run A and Run B by selection or URL order and carry that order through the metric table, chart legend, and settings table. Show each run's model and status next to its name.
2. Put a bordered **Results** panel first. Align metrics by row and compare both values in the same line. Show the leader, tie, or unavailable state for each validation metric. Show duration as a trade-off. Bring attention to a difference with text and subtle emphasis.
3. Add one bordered **Validation accuracy** chart panel below Results. Use a shared percentage axis and label the horizontal axis **Sampled training step**. Use thin horizontal grid lines, a visible legend with run names, and solid versus dashed strokes. End a partial curve at its last recorded sample. If one curve is unavailable, keep the other visible and explain the missing series. Keep both run summaries visible even when neither curve loads.
4. Finish with **Training settings**. Align model, optimizer, learning rate, batch size, epochs, and dropout in one three-column table. Highlight changed values with a subtle surface and stronger text. Keep shared values readable. Describe differences as observations from the runs.

[Primer Card](https://primer.style/product/components/card/) · [Primer data visualization](https://primer.style/product/ui-patterns/data-visualization/)

## Design acceptance checklist

- Home reads as a dense experiment list and uses its toolbar to communicate ranking and selection.
- Comparison reads as one paired record. Runs keep the same order and identity through all three sections.
- The dark theme uses the same neutral surfaces, type scale, controls, and panel treatment across both screens.
- Keyboard users can move through both screens, see focus, and change selection. Selected, current, status, and chart-series states each have a non-color cue.
- Verify text contrast of at least 4.5:1 for normal text and at least 3:1 for control boundaries and focus indicators against adjacent surfaces. Check default, hover, and selected states.
- At 1280 px, 768 px, and 375 px widths, navigation and actions remain reachable. Wide tables scroll locally.
- Check the empty comparison, two finished runs, a pair with an incomplete run, and a pair with one missing curve.

Check control and status colors against their actual backgrounds before sign-off.
