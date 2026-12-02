import { lazy, Suspense, useEffect, useState } from "react";
import { Link, Navigate, useOutletContext, useSearchParams } from "react-router";
import { compareRuns } from "../../experiments/analysis.js";
import { comparisonPath, readComparisonPair } from "../../experiments/comparison-url.js";
import { listRuns } from "../../experiments/data.js";
import "./comparison.css";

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

function PanelTable({ title, pair, outcomeColumn = false, children }) {
  return (
    <section className="comparison-panel">
      <h2>{title}</h2>
      <div className="comparison-table-scroll" tabIndex={0} role="region" aria-label={title}>
        <table className="comparison-table" aria-label={title}>
          <thead>
            <tr>
              <th scope="col">{outcomeColumn ? "Metric" : "Setting"}</th>
              {pair.map((run, index) => (
                <th scope="col" key={run.id}>
                  {runLabels[index]}
                  <small>{run.name}</small>
                </th>
              ))}
              {outcomeColumn && <th scope="col">Observed difference</th>}
            </tr>
          </thead>
          <tbody>{children}</tbody>
        </table>
      </div>
    </section>
  );
}

function ComparisonDetails({ pair }) {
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

      <PanelTable title="Results" pair={pair} outcomeColumn>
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
      </PanelTable>

      <Suspense fallback={<p role="status">Loading validation accuracy chart…</p>}>
        <AccuracyChart pair={pair} labels={runLabels} />
      </Suspense>

      <PanelTable title="Training settings" pair={pair}>
        {comparison.settings.map(({ key, label, values, changed }) => (
          <tr key={key} className={changed ? "comparison-setting-changed" : undefined}>
            <th scope="row">{label}{changed && <small>Different</small>}</th>
            {values.map((value, index) => <td key={pair[index].id}>{value ?? "Unavailable"}</td>)}
          </tr>
        ))}
      </PanelTable>
    </div>
  );
}

function EmptyComparison({ invalid = false }) {
  return (
    <section className="empty-state" aria-labelledby="empty-comparison-title">
      <h2 id="empty-comparison-title">Select two runs to compare</h2>
      {invalid && <p>This link does not identify two available runs.</p>}
      <Link to="/">Go to runs</Link>
    </section>
  );
}

function LoadComparison({ leftId, rightId }) {
  const { restorePair } = useOutletContext();
  const [request, setRequest] = useState({ status: "loading" });
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    const controller = new AbortController();
    listRuns({ signal: controller.signal }).then((runs) => {
      if (controller.signal.aborted) return;
      const left = runs.find((run) => run.id === leftId);
      const right = runs.find((run) => run.id === rightId);

      if (left && right) {
        restorePair(leftId, rightId);
        setRequest({ status: "ready", pair: [left, right] });
      } else {
        setRequest({ status: "invalid" });
      }
    }).catch(() => {
      if (!controller.signal.aborted) setRequest({ status: "error" });
    });
    return () => controller.abort();
  }, [attempt, leftId, rightId, restorePair]);

  if (request.status === "ready") return <ComparisonDetails pair={request.pair} />;
  if (request.status === "invalid") return <EmptyComparison invalid />;
  if (request.status === "error") {
    return (
      <section className="empty-state">
        <p role="alert">Run summaries could not load.</p>
        <button className="comparison-retry" type="button" onClick={() => {
          setRequest({ status: "loading" });
          setAttempt((current) => current + 1);
        }}>Retry</button>
      </section>
    );
  }
  return <p role="status">Loading run summaries…</p>;
}

export default function Comparison() {
  const [params] = useSearchParams();
  const { selectedRunIds } = useOutletContext();
  const pair = readComparisonPair(params);

  if (pair === null && selectedRunIds.length === 2) {
    return <Navigate to={comparisonPath(selectedRunIds)} replace />;
  }

  return (
    <>
      <h1>Run comparison</h1>
      {pair?.length === 2
        ? <LoadComparison key={pair.join("/")} leftId={pair[0]} rightId={pair[1]} />
        : <EmptyComparison invalid={pair !== null} />}
    </>
  );
}
