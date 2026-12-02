import { lazy, Suspense, useEffect } from "react";
import { Link, Navigate, useSearchParams } from "react-router";
import {
  comparisonPath,
  readComparisonPair,
} from "../../../app/comparison-url.js";
import { compareRuns } from "./analysis.js";

const AccuracyChart = lazy(() => import("./AccuracyChart.jsx"));
const labels = ["Run A", "Run B"];
const results = [
  ["accuracy", "Peak validation accuracy", (n) => (n * 100).toFixed(2) + "%"],
  ["loss", "Final validation loss", (n) => n.toFixed(4)],
  ["duration", "Training duration", (n) => n + " min"],
];

function describeResult(key, { outcome, gap, provisional }) {
  if (outcome === "unavailable") return "Comparison unavailable";
  if (outcome === "tie") return provisional ? "Tie so far" : "Tie";
  const name = outcome === "a" ? labels[0] : labels[1];
  const amount = key === "accuracy" ? gap * 100 : gap;
  const digits = key === "loss" ? 4 : 2;
  const rounded = amount.toFixed(digits);
  const difference = Number(rounded)
    ? rounded
    : "< " + (10 ** -digits).toFixed(digits);
  if (key === "duration")
    return (
      name +
      " took " +
      difference +
      " min less" +
      (provisional ? " so far" : "")
    );
  const unit = key === "accuracy" ? " percentage points" : " loss";
  return (
    name +
    " leads by " +
    difference +
    unit +
    (provisional ? " (provisional)" : "")
  );
}

function ComparisonTable({ title, pair, results, children }) {
  return (
    <section>
      <h2>{title}</h2>
      <div
        className="table-scroll"
        role="region"
        aria-label={title}
        tabIndex={0}
      >
        <table aria-label={title}>
          <thead>
            <tr>
              <th scope="col">{results ? "Metric" : "Setting"}</th>
              {pair.map((run, index) => (
                <th scope="col" key={run.id} className={results ? "number" : undefined}>
                  {labels[index]}
                  <small>{run.name}</small>
                </th>
              ))}
              {results && <th scope="col">Observed difference</th>}
            </tr>
          </thead>
          <tbody>{children}</tbody>
        </table>
      </div>
    </section>
  );
}

function ComparisonResults({ pair }) {
  const comparison = compareRuns(...pair);
  return (
    <>
      <ComparisonTable title="Results" pair={pair} results>
        <tr>
          <th scope="row">Run status</th>
          {pair.map((run) => (
            <td key={run.id} className={"number status " + run.status}>
              {run.status}
              <small>{run.id}</small>
            </td>
          ))}
          <td />
        </tr>
        {results.map(([key, label, format]) => (
          <tr key={key}>
            <th scope="row">{label}</th>
            {comparison[key].values.map((value, index) => (
              <td className="number" key={pair[index].id}>
                {value == null ? "Unavailable" : format(value)}
                {value != null && pair[index].status !== "finished" && (
                  <small>Partial</small>
                )}
              </td>
            ))}
            <td>{describeResult(key, comparison[key])}</td>
          </tr>
        ))}
      </ComparisonTable>
      <Suspense
        fallback={<p role="status">Loading validation accuracy chart…</p>}
      >
        <AccuracyChart
          key={pair.map((run) => run.id).join("/")}
          pair={pair}
          labels={labels}
        />
      </Suspense>
      <ComparisonTable title="Training settings" pair={pair}>
        {comparison.settings.map(({ key, label, values, changed }) => (
          <tr key={key} className={changed ? "selected" : undefined}>
            <th scope="row">
              {label}
              {changed && <small>Different</small>}
            </th>
            {values.map((value, index) => (
              <td key={pair[index].id}>{value ?? "Unavailable"}</td>
            ))}
          </tr>
        ))}
      </ComparisonTable>
    </>
  );
}

export default function Comparison({ request, retry, selected, setSelected }) {
  const [params] = useSearchParams();
  const ids = readComparisonPair(params);
  const [left, right] = (ids ?? []).map((id) =>
    request.runs?.find((run) => run.id === id),
  );
  const leftId = left?.id;
  const rightId = right?.id;

  useEffect(() => {
    if (leftId && rightId) setSelected([leftId, rightId]);
  }, [leftId, rightId, setSelected]);

  if (ids === null && selected.length === 2) {
    return <Navigate to={comparisonPath(selected)} replace />;
  }

  return (
    <>
      <h1>Run comparison</h1>
      {left && right ? (
        <ComparisonResults pair={[left, right]} />
      ) : ids?.length === 2 && request.status === "loading" ? (
        <p role="status">Loading run summaries…</p>
      ) : ids?.length === 2 && request.status === "error" ? (
        <div className="panel">
          <p role="alert">Run summaries could not load.</p>
          <button onClick={retry}>Retry</button>
        </div>
      ) : (
        <div className="panel">
          <h2>Select two runs to compare</h2>
          {ids !== null && (
            <p>This link does not identify two available runs.</p>
          )}
          <Link to="/">Go to runs</Link>
        </div>
      )}
    </>
  );
}
