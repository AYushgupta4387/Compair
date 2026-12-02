export default function ComparisonTable({ title, pair, labels, outcomeColumn = false, children }) {
  return (
    <section className="comparison-panel">
      <h2>{title}</h2>
      <div className="comparison-table-scroll" tabIndex={0} role="region" aria-label={title}>
        <table className="comparison-table" aria-label={title}>
          <thead>
            <tr>
              <th scope="col">{outcomeColumn ? "Metric" : "Setting"}</th>
              {pair.map((run, index) => (
                <th scope="col" key={run.id}>
                  {labels[index]}
                  <small>{run.name}</small>
                </th>
              ))}
              {outcomeColumn && <th scope="col">Observed difference</th>}
            </tr>
          </thead>
          <tbody>{children}</tbody>
        </table>
      </div>
    </section>
  );
}
