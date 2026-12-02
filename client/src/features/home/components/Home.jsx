import { useState } from "react";
import { createPortal } from "react-dom";
import {
  getCoreRowModel,
  getFilteredRowModel,
  getSortedRowModel,
  useReactTable,
} from "@tanstack/react-table";
import { useNavigate } from "react-router";
import { comparisonPath } from "../../../app/comparison-url.js";

import RunsTable, { columns } from "./RunsTable.jsx";

const emptyRuns = [];

export default function Home({ request, retry, selected, setSelected }) {
  const navigate = useNavigate();
  const [limit, setLimit] = useState(false);
  const runs = request.runs ?? emptyRuns;
  const models = [...new Set(runs.map((run) => run.params.model))].sort();
  const table = useReactTable({
    data: runs,
    columns,
    getRowId: (run) => run.id,
    getCoreRowModel: getCoreRowModel(),
    getFilteredRowModel: getFilteredRowModel(),
    getSortedRowModel: getSortedRowModel(),
    enableMultiSort: false,
  });
  const {
    columnFilters,
    sorting: [sort],
  } = table.getState();
  const { rows, rowsById } = table.getRowModel();
  const status = table.getColumn("status");
  const model = table.getColumn("model");

  function toggleRun(id) {
    if (selected.includes(id)) {
      setSelected(selected.filter((runId) => runId !== id));
    } else if (selected.length === 2) {
      setLimit(true);
      return;
    } else {
      setSelected([...selected, id]);
    }
    setLimit(false);
  }

  return (
    <>
      <h1>Training runs</h1>
      {request.status === "loading" && (
        <p role="status">Loading training runs…</p>
      )}
      {request.status !== "loading" && !runs.length && (
        <div className="panel">
          <p role={request.status === "error" ? "alert" : "status"}>
            {request.status === "error"
              ? "Couldn't load the training runs."
              : "No training runs available."}
          </p>
          <button onClick={retry}>Retry</button>
        </div>
      )}
      {!!runs.length && (
        <>
          <p role="status">
            {rows.length} of {runs.length} runs ·{" "}
            {sort
              ? "Sorted by " +
                table.getColumn(sort.id).columnDef.header.toLowerCase()
              : "Ranked by peak validation accuracy · Finished, running, then crashed"}
          </p>
          <div className="controls">
            <label>
              Status{" "}
              <select
                value={status.getFilterValue() ?? ""}
                onChange={(event) => status.setFilterValue(event.target.value)}
              >
                <option value="">All statuses</option>
                <option value="finished">Finished</option>
                <option value="running">Running</option>
                <option value="crashed">Crashed</option>
              </select>
            </label>
            <label>
              Model{" "}
              <select
                value={model.getFilterValue() ?? ""}
                onChange={(event) => model.setFilterValue(event.target.value)}
              >
                <option value="">All models</option>
                {models.map((name) => (
                  <option key={name}>{name}</option>
                ))}
              </select>
            </label>
            <button
              disabled={!columnFilters.length && !sort}
              onClick={() => {
                table.resetColumnFilters();
                table.resetSorting();
              }}
            >
              Reset view
            </button>
            <span role="status">{selected.length} of 2 selected</span>
            <button
              type="button"
              disabled={!selected.length}
              onClick={() => {
                setSelected([]);
                setLimit(false);
              }}
            >
              Clear selection
            </button>
            <button
              className="primary"
              disabled={selected.length !== 2}
              onClick={() => navigate(comparisonPath(selected))}
            >
              Compare selected
            </button>
          </div>
          <RunsTable table={table} selected={selected} toggleRun={toggleRun} />
        </>
      )}
      {createPortal(
        <div className={limit ? "selection-toast" : "sr-only"}>
          <div role="status" aria-atomic="true">
            {limit && (
              <>
                <strong>Two-run limit reached</strong>
                <div>
                  Deselect a run to choose another.
                  {selected.some((id) => !rowsById[id]) &&
                    " Clear filters to show hidden selections."}
                </div>
              </>
            )}
          </div>
          {limit && (
            <button
              type="button"
              aria-label="Dismiss selection warning"
              onClick={() => setLimit(false)}
            >
              ×
            </button>
          )}
        </div>,
        document.body,
      )}
    </>
  );
}
