import { ArrowSwitchIcon, HomeIcon } from "@primer/octicons-react";
import { useCallback, useState } from "react";
import { NavLink, Navigate, Outlet, Route, Routes } from "react-router";
import Comparison from "../features/comparison/Comparison.jsx";
import Home from "../features/home/Home.jsx";
import { comparisonPath } from "../experiments/comparison-url.js";

function AppShell() {
  const [selection, setSelection] = useState({
    selectedRunIds: [],
    selectionLimitReached: false,
  });

  function toggleRun(id) {
    setSelection(({ selectedRunIds }) => {
      if (selectedRunIds.includes(id)) {
        return {
          selectedRunIds: selectedRunIds.filter(
            (selectedId) => selectedId !== id,
          ),
          selectionLimitReached: false,
        };
      }

      if (selectedRunIds.length === 2) {
        return { selectedRunIds, selectionLimitReached: true };
      }

      return {
        selectedRunIds: [...selectedRunIds, id],
        selectionLimitReached: false,
      };
    });
  }

  function dismissSelectionLimit() {
    setSelection((current) => ({ ...current, selectionLimitReached: false }));
  }

  const restorePair = useCallback((leftId, rightId) => {
    setSelection((current) => {
      if (current.selectedRunIds[0] === leftId && current.selectedRunIds[1] === rightId) {
        return current;
      }
      return { selectedRunIds: [leftId, rightId], selectionLimitReached: false };
    });
  }, []);
  const comparisonDestination = selection.selectedRunIds.length === 2
    ? comparisonPath(selection.selectedRunIds)
    : "/comparison";

  return (
    <div className="app-shell">
      <header className="sidebar">
        <div className="wordmark">Compair</div>

        <nav className="navigation" aria-label="Main navigation">
          <NavLink to="/" end>
            <HomeIcon size={16} />
            Home
          </NavLink>

          <NavLink to={comparisonDestination}>
            <ArrowSwitchIcon size={16} />
            Comparison
          </NavLink>
        </nav>
      </header>

      <main className="main-content">
        <Outlet context={{ ...selection, toggleRun, dismissSelectionLimit, restorePair }} />
      </main>
    </div>
  );
}

export default function App() {
  return (
    <Routes>
      <Route element={<AppShell />}>
        <Route index element={<Home />} />
        <Route path="comparison" element={<Comparison />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Route>
    </Routes>
  );
}
