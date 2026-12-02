import {
  getCoreRowModel,
  getFilteredRowModel,
  getSortedRowModel,
  useReactTable,
} from "@tanstack/react-table";
import { useEffect, useState } from "react";
import { useNavigate, useOutletContext } from "react-router";
import { comparisonPath } from "../../../app/comparison-url.js";
import { listRuns } from "../../../api/runs.js";
import RunsTable from "./RunsTable.jsx";
import RunsToolbar from "./RunsToolbar.jsx";
import SelectionLimitToast from "./SelectionLimitToast.jsx";
import { columns } from "./run-columns.jsx";
import "./home.css";
import "./runs-table.css";

const emptyRuns = [];

export default function Home() {
  const {
    selectedRunIds,
    selectionLimitReached,
    toggleRun,
    dismissSelectionLimit,
  } = useOutletContext();
  const navigate = useNavigate();
  const [request, setRequest] = useState({ status: "loading" });
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    const controller = new AbortController();
    listRuns({ signal: controller.signal }).then(
      (runs) => {
        if (!controller.signal.aborted) {
          setRequest({ status: "ready", runs });
        }
      },
      () => {
        if (!controller.signal.aborted) setRequest({ status: "error" });
      },
    );
    return () => controller.abort();
  }, [attempt]);

  function retry() {
    setRequest({ status: "loading" });
    setAttempt((previous) => previous + 1);
  }

  const runs = request.runs ?? emptyRuns;
  const table = useReactTable({
    data: runs,
    columns,
    getRowId: (run) => run.id,
    getCoreRowModel: getCoreRowModel(),
    getFilteredRowModel: getFilteredRowModel(),
    getSortedRowModel: getSortedRowModel(),
    enableMultiSort: false,
    meta: { selectedRunIds, toggleRun },
  });
  const { columnFilters } = table.getState();
  const rows = table.getRowModel().rows;
  const hiddenSelection = selectedRunIds.some(
    (id) => !rows.some((row) => row.id === id),
  );
  const models = [...new Set(runs.map((run) => run.params.model))].sort();
  const canCompare =
    selectedRunIds.length === 2 &&
    selectedRunIds.every((id) => runs.some((run) => run.id === id));

  return (
    <>
      <header className="runs-heading">
        <h1>Training runs</h1>
        {request.status === "ready" && (
          <span className="run-muted" role="status">
            {columnFilters.length
              ? `${rows.length} of ${runs.length} runs`
              : `${runs.length} runs`}
          </span>
        )}
      </header>

      <section className="runs-panel" aria-label="Training runs">
        <RunsToolbar
          table={table}
          models={models}
          selectedCount={selectedRunIds.length}
          canCompare={canCompare}
          onCompare={() => {
            dismissSelectionLimit();
            navigate(comparisonPath(selectedRunIds));
          }}
        />

        {request.status === "loading" && (
          <p className="runs-message" role="status">
            Loading training runs…
          </p>
        )}
        {(request.status === "error" ||
          (request.status === "ready" && runs.length === 0)) && (
          <div className="runs-message">
            <p role={request.status === "error" ? "alert" : "status"}>
              {request.status === "error"
                ? "Couldn't load the training runs."
                : "No training runs available."}
            </p>
            <button className="runs-retry" type="button" onClick={retry}>
              Retry
            </button>
          </div>
        )}

        {runs.length > 0 && (
          <RunsTable table={table} selectedRunIds={selectedRunIds} />
        )}
      </section>

      <SelectionLimitToast
        visible={selectionLimitReached}
        hiddenSelection={columnFilters.length > 0 && hiddenSelection}
        onDismiss={dismissSelectionLimit}
      />
    </>
  );
}
