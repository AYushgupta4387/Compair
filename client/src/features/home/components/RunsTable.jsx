export const columns = [
  { accessorKey: "name", header: "Run", sortingFn: "alphanumeric", sortDescFirst: false },
  { id: "model", accessorFn: (run) => run.params.model, header: "Model", filterFn: "equals", enableSorting: false },
  { accessorKey: "status", header: "Status", filterFn: "equals", enableSorting: false },
  {
    id: "accuracy",
    accessorFn: (run) => run.summary.bestValAccuracy ?? undefined,
    header: "Peak validation accuracy",
    sortingFn: "basic", sortUndefined: "last", sortDescFirst: true,
    meta: { format: (value) => (value * 100).toFixed(2) + "%", partial: true },
  },
  {
    id: "loss",
    accessorFn: (run) => run.summary.finalValLoss ?? undefined,
    header: "Final validation loss",
    sortingFn: "basic", sortUndefined: "last", sortDescFirst: false,
    meta: { format: (value) => value.toFixed(4), partial: true },
  },
  {
    accessorKey: "durationMinutes",
    header: "Training duration",
    sortingFn: "basic", sortDescFirst: false,
    meta: { format: (value) => value + " min" },
  },
];

export default function RunsTable({ table, selected, toggleRun }) {
  const { rows } = table.getRowModel();
  const { sorting } = table.getState();
  const metrics = table.getVisibleLeafColumns().filter((column) => column.columnDef.meta);

  return (
    <div className="table-scroll run-list" role="region" aria-label="Run table" tabIndex={0}>
      <table aria-label="Training runs">
        <thead>
          <tr>
            <th scope="col">Select</th>
            {table.getLeafHeaders().map(({ column }) => {
              const direction = column.getIsSorted();
              const defaultRank = !sorting.length && column.id === "accuracy";
              const ariaSort = { asc: "ascending", desc: "descending" };
              return (
                <th key={column.id} scope="col" className={column.columnDef.meta ? "number" : undefined}
                  aria-sort={ariaSort[direction] ?? (defaultRank ? "other" : undefined)}>
                  {column.getCanSort() ? (
                    <button className="sort" onClick={column.getToggleSortingHandler()}>
                      {column.columnDef.header}
                      {(direction || defaultRank) && (
                        <span aria-hidden="true">{direction === "asc" ? " ↑" : " ↓"}</span>
                      )}
                    </button>
                  ) : column.columnDef.header}
                </th>
              );
            })}
          </tr>
        </thead>
        <tbody>
          {rows.map(({ id, original: run, getValue }) => (
            <tr key={id} className={selected.includes(id) ? "selected" : undefined}>
              <td>
                <label className="checkbox">
                  <input type="checkbox" aria-label={`Select ${run.name} (${id})`}
                    checked={selected.includes(id)} onChange={() => toggleRun(id)} />
                </label>
              </td>
              <th scope="row">{run.name}<small>{id}</small></th>
              <td>{run.params.model}</td>
              <td className={"status " + run.status}>{run.status}</td>
              {metrics.map((column) => {
                const value = getValue(column.id);
                const { format, partial } = column.columnDef.meta;
                return (
                  <td key={column.id} className="number">
                    {value == null ? "Unavailable" : format(value)}
                    {value != null && partial && run.status !== "finished" && <small>Partial</small>}
                  </td>
                );
              })}
            </tr>
          ))}
          {!rows.length && (
            <tr><td colSpan={columns.length + 1}>No runs match these filters.</td></tr>
          )}
        </tbody>
      </table>
    </div>
  );
}
