import { Link } from "react-router";

export default function Comparison() {
  return (
    <>
      <h1>Run comparison</h1>
      <section className="empty-state" aria-labelledby="empty-comparison-title">
        <h2 id="empty-comparison-title">Select two runs to compare</h2>
        <Link to="/">Go to runs</Link>
      </section>
    </>
  );
}
