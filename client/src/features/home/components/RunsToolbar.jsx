import { runStatuses } from "./run-columns.jsx";

export default function RunsToolbar({ table, models, selectedCount, canCompare, onCompare }) {
  const { columnFilters, sorting: [sort] } = table.getState();
  const statusColumn = table.getColumn("status");
  const modelColumn = table.getColumn("model");

  return (
    <>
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
          <span role="status">{selectedCount} of 2 selected</span>
          <button
            className="compare-button"
            type="button"
            disabled={!canCompare}
            onClick={onCompare}
          >
            Compare selected
          </button>
        </div>
      </div>

      {models.length > 0 && (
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
    </>
  );
}
