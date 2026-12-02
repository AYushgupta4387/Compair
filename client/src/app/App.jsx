import { useEffect, useState } from "react";
import { NavLink, Navigate, Route, Routes } from "react-router";
import { listRuns } from "../api/runs.js";
import Comparison from "../features/comparison/index.js";
import Home from "../features/home/index.js";
import { comparisonPath } from "./comparison-url.js";

export default function App() {
  const [selected, setSelected] = useState([]);
  const [request, setRequest] = useState({ status: "loading" });
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    const controller = new AbortController();
    listRuns(controller.signal).then(
      (runs) => {
        if (!controller.signal.aborted) setRequest({ status: "ready", runs });
      },
      () => {
        if (!controller.signal.aborted) setRequest({ status: "error" });
      },
    );
    return () => controller.abort();
  }, [attempt]);

  function retry() {
    setRequest({ status: "loading" });
    setAttempt((count) => count + 1);
  }

  const compareTo =
    selected.length === 2 ? comparisonPath(selected) : "/comparison";

  return (
    <div className="app-shell">
      <header className="sidebar">
        <strong>Compair</strong>
        <nav aria-label="Main navigation">
          <NavLink to="/" end>
            Home
          </NavLink>
          <NavLink to={compareTo}>Comparison</NavLink>
        </nav>
      </header>
      <main>
        <Routes>
          <Route
            index
            element={<Home {...{ request, retry, selected, setSelected }} />}
          />
          <Route
            path="comparison"
            element={
              <Comparison {...{ request, retry, selected, setSelected }} />
            }
          />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </main>
    </div>
  );
}
