import { lazy, Suspense } from "react";
import { compareRuns } from "./analysis.js";
import ComparisonTable from "./ComparisonTable.jsx";

const AccuracyChart = lazy(() => import("./AccuracyChart.jsx"));
const runLabels = ["Run A", "Run B"];
const resultRows = [
  ["accuracy", "Peak validation accuracy", (value) => `${(value * 100).toFixed(2)}%`],
  ["loss", "Final validation loss", (value) => value.toFixed(4)],
  ["duration", "Training duration", (value) => `${value.toLocaleString("en")} min`],
];

function formatGap(value, decimals) {
  const rounded = value.toFixed(decimals);
  return Number(rounded) === 0 ? `< ${(10 ** -decimals).toFixed(decimals)}` : rounded;
}

function describeOutcome(key, { outcome, gap, provisional }) {
  if (outcome === "unavailable") return "Comparison unavailable";
  if (outcome === "tie") return provisional ? "Tie so far" : "Tie";

  const run = outcome === "a" ? "Run A" : "Run B";
  if (key === "duration") {
    return `${run} recorded ${formatGap(gap, 2)} min less${provisional ? " so far" : ""}`;
  }
  const difference = key === "accuracy"
    ? `${formatGap(gap * 100, 2)} percentage points`
    : `${formatGap(gap, 4)} lower loss`;
  return `${run} leads by ${difference}${provisional ? " (provisional)" : ""}`;
}

export default function ComparisonDetails({ pair }) {
  const comparison = compareRuns(...pair);

  return (
    <div className="comparison-details">
      <ul className="comparison-pair" aria-label="Compared runs">
        {pair.map((run, index) => (
          <li key={run.id}>
            <small>{runLabels[index]} · {run.id}</small>
            <strong>{run.name}</strong>
            <span>{run.params.model} · <span className="comparison-status">{run.status}</span></span>
          </li>
        ))}
      </ul>

      <ComparisonTable title="Results" pair={pair} labels={runLabels} outcomeColumn>
        {resultRows.map(([key, label, format]) => {
          const result = comparison[key];
          return (
            <tr key={key}>
              <th scope="row">{label}</th>
              {result.values.map((value, index) => (
                <td key={pair[index].id}>
                  {value == null ? "Unavailable" : format(value)}
                  {value != null && pair[index].status !== "finished" && <small>Partial</small>}
                </td>
              ))}
              <td>{describeOutcome(key, result)}</td>
            </tr>
          );
        })}
      </ComparisonTable>

      <Suspense fallback={<p role="status">Loading validation accuracy chart…</p>}>
        <AccuracyChart pair={pair} labels={runLabels} />
      </Suspense>

      <ComparisonTable title="Training settings" pair={pair} labels={runLabels}>
        {comparison.settings.map(({ key, label, values, changed }) => (
          <tr key={key} className={changed ? "comparison-setting-changed" : undefined}>
            <th scope="row">{label}{changed && <small>Different</small>}</th>
            {values.map((value, index) => <td key={pair[index].id}>{value ?? "Unavailable"}</td>)}
          </tr>
        ))}
      </ComparisonTable>
    </div>
  );
}
