import { CheckCircleIcon, ClockIcon, XCircleIcon } from "@primer/octicons-react";

export const runStatuses = {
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

export const columns = [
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
