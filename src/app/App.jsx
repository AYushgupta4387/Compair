import { ArrowSwitchIcon, HomeIcon } from "@primer/octicons-react";
import { useState } from "react";
import { NavLink, Navigate, Outlet, Route, Routes } from "react-router";
import Comparison from "../features/comparison/Comparison.jsx";
import Home from "../features/home/Home.jsx";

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

  return (
    <div className="app-shell">
      <header className="sidebar">
        <div className="wordmark">Compair</div>

        <nav className="navigation" aria-label="Main navigation">
          <NavLink to="/" end>
            <HomeIcon size={16} />
            Home
          </NavLink>

          <NavLink to="/comparison">
            <ArrowSwitchIcon size={16} />
            Comparison
          </NavLink>
        </nav>
      </header>

      <main className="main-content">
        <Outlet context={{ ...selection, toggleRun }} />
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
