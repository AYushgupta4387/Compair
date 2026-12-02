import { useEffect, useState } from "react";
import { Link, Navigate, useOutletContext, useSearchParams } from "react-router";
import ComparisonDetails from "./ComparisonDetails.jsx";
import { comparisonPath, readComparisonPair } from "../../../app/comparison-url.js";
import { listRuns } from "../../../api/runs.js";
import "./comparison.css";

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
