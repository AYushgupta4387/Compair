import {
  ArrowDownIcon,
  ArrowUpIcon,
  CheckCircleIcon,
  ClockIcon,
  AlertIcon,
  XCircleIcon,
  XIcon,
} from "@primer/octicons-react";
import {
  flexRender,
  getCoreRowModel,
  getFilteredRowModel,
  getSortedRowModel,
  useReactTable,
} from "@tanstack/react-table";
import { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import { useNavigate, useOutletContext } from "react-router";
import { rankRuns } from "../../experiments/analysis.js";
import { comparisonPath } from "../../experiments/comparison-url.js";
import { listRuns } from "../../experiments/data.js";
import "./home.css";

const emptyRuns = [];
const runStatuses = {
  finished: { label: "Finished", Icon: CheckCircleIcon },
  running: { label: "Running", Icon: ClockIcon },
  crashed: { label: "Crashed", Icon: XCircleIcon },
};

function Metric({ value, partial, format }) {
  if (value === undefined)
    return <span className="run-muted">Unavailable</span>;

  return (
    <>
      {format(value)}
      {partial && <span className="run-metric-note">Partial</span>}
    </>
  );
}

const columns = [
  {
    id: "select",
    header: "Select",
    meta: { className: "run-selection" },
    cell: ({ row, table }) => {
      const { selectedRunIds, toggleRun } = table.options.meta;
      return (
        <label>
          <input
            type="checkbox"
            aria-label={`Select ${row.original.name} (${row.id})`}
            checked={selectedRunIds.includes(row.id)}
            onChange={() => toggleRun(row.id)}
          />
        </label>
      );
    },
  },
  {
    accessorKey: "name",
    header: "Run",
    sortDescFirst: false,
    sortingFn: "alphanumeric",
    cell: ({ row, getValue }) => (
      <>
        {getValue()}
        <small className="run-id">{row.id}</small>
      </>
    ),
  },
  {
    id: "model",
    accessorFn: (run) => run.params.model,
    header: "Model",
    enableSorting: false,
    filterFn: "equalsString",
  },
  {
    accessorKey: "status",
    header: "Status",
    enableSorting: false,
    filterFn: "equalsString",
    cell: ({ getValue }) => {
      const status = getValue();
      const { label, Icon } = runStatuses[status];
      return (
        <span className={`run-status run-status-${status}`}>
          <Icon size={16} /> {label}
        </span>
      );
    },
  },
  {
    id: "accuracy",
    accessorFn: (run) => run.summary.bestValAccuracy ?? undefined,
    header: "Peak validation accuracy",
    meta: { className: "run-number" },
    sortDescFirst: true,
    sortingFn: "basic",
    sortUndefined: "last",
    cell: ({ getValue, row }) => (
      <Metric
        value={getValue()}
        partial={row.original.status !== "finished"}
        format={(value) => `${(value * 100).toFixed(2)}%`}
      />
    ),
  },
  {
    id: "loss",
    accessorFn: (run) => run.summary.finalValLoss ?? undefined,
    header: "Final validation loss",
    meta: { className: "run-number" },
    sortDescFirst: false,
    sortingFn: "basic",
    sortUndefined: "last",
    cell: ({ getValue, row }) => (
      <Metric
        value={getValue()}
        partial={row.original.status !== "finished"}
        format={(value) => value.toFixed(4)}
      />
    ),
  },
  {
    accessorKey: "durationMinutes",
    header: "Training duration",
    meta: { className: "run-number" },
    sortDescFirst: false,
    sortingFn: "basic",
    cell: ({ getValue }) => `${getValue()} min`,
  },
];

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
          setRequest({ status: "ready", runs: rankRuns(runs) });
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
  const {
    columnFilters,
    sorting: [sort],
  } = table.getState();
  const rows = table.getRowModel().rows;
  const hiddenSelection = selectedRunIds.some(
    (id) => !rows.some((row) => row.id === id),
  );
  const models = [...new Set(runs.map((run) => run.params.model))].sort();
  const statusColumn = table.getColumn("status");
  const modelColumn = table.getColumn("model");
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
        <div className="runs-toolbar">
          <div className="runs-ranking">
            <span>
              {sort
                ? `Sorted by ${table.getColumn(sort.id).columnDef.header.toLowerCase()}`
                : "Ranked by peak validation accuracy"}
            </span>
            <small>
              {sort
                ? sort.desc
                  ? "Descending"
                  : "Ascending"
                : "Finished, running, then crashed"}
            </small>
          </div>
          <div className="runs-actions">
            <span role="status">{selectedRunIds.length} of 2 selected</span>
            <button
              className="compare-button"
              type="button"
              disabled={!canCompare}
              onClick={() => {
                dismissSelectionLimit();
                navigate(comparisonPath(selectedRunIds));
              }}
            >
              Compare selected
            </button>
          </div>
        </div>

        {runs.length > 0 && (
          <div className="runs-filters">
            <label>
              Status
              <select
                value={statusColumn.getFilterValue() ?? ""}
                onChange={(event) =>
                  statusColumn.setFilterValue(event.target.value || undefined)
                }
              >
                <option value="">All statuses</option>
                {Object.entries(runStatuses).map(([status, { label }]) => (
                  <option key={status} value={status}>
                    {label}
                  </option>
                ))}
              </select>
            </label>
            <label>
              Model
              <select
                value={modelColumn.getFilterValue() ?? ""}
                onChange={(event) =>
                  modelColumn.setFilterValue(event.target.value || undefined)
                }
              >
                <option value="">All models</option>
                {models.map((model) => (
                  <option key={model} value={model}>
                    {model}
                  </option>
                ))}
              </select>
            </label>
            <button
              className="runs-retry"
              type="button"
              disabled={!columnFilters.length && !sort}
              onClick={() => {
                table.resetColumnFilters();
                table.resetSorting();
              }}
            >
              Reset view
            </button>
          </div>
        )}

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
          <div
            className="runs-scroll"
            role="region"
            aria-label="Run table"
            tabIndex={0}
          >
            <table className="runs-table" aria-label="Training runs">
              <thead>
                {table.getHeaderGroups().map((group) => (
                  <tr key={group.id}>
                    {group.headers.map(({ column, id }) => {
                      const direction = column.getIsSorted();
                      const defaultRank = !sort && column.id === "accuracy";
                      const label = column.columnDef.header;
                      return (
                        <th
                          key={id}
                          scope="col"
                          className={column.columnDef.meta?.className}
                          aria-sort={
                            direction === "asc"
                              ? "ascending"
                              : direction === "desc"
                                ? "descending"
                                : defaultRank
                                  ? "other"
                                  : undefined
                          }
                        >
                          {column.getCanSort() ? (
                            <button
                              className="run-sort"
                              type="button"
                              onClick={column.getToggleSortingHandler()}
                            >
                              {label}
                              {direction === "asc" ? (
                                <ArrowUpIcon size={16} />
                              ) : (
                                <ArrowDownIcon
                                  size={16}
                                  className={
                                    direction || defaultRank
                                      ? ""
                                      : "run-sort-idle"
                                  }
                                />
                              )}
                            </button>
                          ) : (
                            label
                          )}
                        </th>
                      );
                    })}
                  </tr>
                ))}
              </thead>
              <tbody>
                {rows.map((row) => (
                  <tr
                    key={row.id}
                    className={
                      selectedRunIds.includes(row.id)
                        ? "run-selected"
                        : undefined
                    }
                  >
                    {row.getVisibleCells().map((cell) => {
                      const content = flexRender(
                        cell.column.columnDef.cell,
                        cell.getContext(),
                      );
                      return cell.column.id === "name" ? (
                        <th key={cell.id} scope="row">
                          {content}
                        </th>
                      ) : (
                        <td
                          key={cell.id}
                          className={cell.column.columnDef.meta?.className}
                        >
                          {content}
                        </td>
                      );
                    })}
                  </tr>
                ))}
                {rows.length === 0 && (
                  <tr>
                    <td colSpan={columns.length}>
                      <span role="status">No runs match these filters.</span>
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        )}
      </section>

      {createPortal(
        <div className={selectionLimitReached ? "runs-toast" : "runs-sr-only"}>
          {selectionLimitReached && <AlertIcon size={20} />}
          <div className="runs-toast-message" role="status" aria-atomic="true">
            {selectionLimitReached && (
              <>
                <strong>Two-run limit reached</strong>
                <span>
                  Deselect a run to choose another.
                  {columnFilters.length > 0 &&
                    hiddenSelection &&
                    " Clear filters to show hidden selections."}
                </span>
              </>
            )}
          </div>
          {selectionLimitReached && (
            <button
              className="runs-toast-close"
              type="button"
              aria-label="Dismiss selection warning"
              onClick={dismissSelectionLimit}
            >
              <XIcon size={16} />
            </button>
          )}
        </div>,
        document.body,
      )}
    </>
  );
}
