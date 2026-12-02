import { ArrowDownIcon, ArrowUpIcon } from "@primer/octicons-react";
import { flexRender } from "@tanstack/react-table";

export default function RunsTable({ table, selectedRunIds }) {
  const { sorting: [sort] } = table.getState();
  const rows = table.getRowModel().rows;

  return (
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
              <td colSpan={table.getVisibleLeafColumns().length}>
                <span role="status">No runs match these filters.</span>
              </td>
            </tr>
          )}
        </tbody>
      </table>
    </div>
  );
}
