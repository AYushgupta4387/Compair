import { useEffect, useState } from "react";
import {
  CartesianGrid,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { getRunMetrics } from "../../experiments/data.js";

const strokes = ["#58a6ff", "#f2cc60"];

function useCurve(id) {
  const [curve, setCurve] = useState({ status: "loading" });

  useEffect(() => {
    const controller = new AbortController();
    getRunMetrics(id, { signal: controller.signal })
      .then((points) => {
        if (controller.signal.aborted) return;
        setCurve(
          points.some((point) => point.valAccuracy !== null)
            ? { status: "ready", points }
            : { status: "empty" },
        );
      })
      .catch(() => {
        if (!controller.signal.aborted) setCurve({ status: "error" });
      });
    return () => controller.abort();
  }, [id]);

  return curve;
}

const percent = (value) => `${(value * 100).toFixed(2)}%`;
const curveMessages = {
  loading: "Loading curve…",
  empty: "No validation accuracy samples.",
  error: "Curve could not load.",
};

function AccuracyTooltip({ active, label, series }) {
  if (!active || label == null) return null;

  const samples = series.flatMap((curve) => {
    const point = curve.points.find(({ step }) => step === Number(label));
    return point?.valAccuracy != null
      ? [{ name: curve.name, value: point.valAccuracy }]
      : [];
  });
  if (!samples.length) return null;

  return (
    <div className="accuracy-tooltip">
      <strong>Sampled step {label}</strong>
      {samples.map(({ name, value }) => (
        <div key={name}>
          {name} · {percent(value)}
        </div>
      ))}
    </div>
  );
}

export default function AccuracyChart({ pair, labels }) {
  const left = useCurve(pair[0].id);
  const right = useCurve(pair[1].id);
  const series = [left, right].map((curve, index) => ({
    ...curve,
    name: `${labels[index]} · ${pair[index].name}`,
    stroke: strokes[index],
    dash: index === 1 ? "6 4" : undefined,
    partial: pair[index].status !== "finished",
  }));
  const available = series.filter((curve) => curve.status === "ready");
  const steps = [
    ...new Set(
      available.flatMap(({ points }) => points.map(({ step }) => step)),
    ),
  ].sort((a, b) => a - b);

  return (
    <section
      className="comparison-panel"
      aria-labelledby="accuracy-chart-title"
    >
      <h2 id="accuracy-chart-title">Validation accuracy</h2>
      <ul className="curve-legend" aria-label="Chart series">
        {series.map((curve) => (
          <li key={curve.name}>
            <span
              className="curve-swatch"
              aria-hidden="true"
              style={{
                borderColor: curve.stroke,
                borderTopStyle: curve.dash ? "dashed" : "solid",
              }}
            />
            <span>
              {curve.name}
              {curve.partial && <small>Partial</small>}
              {curveMessages[curve.status] && (
                <small role="status">{curveMessages[curve.status]}</small>
              )}
            </span>
          </li>
        ))}
      </ul>
      {available.length > 0 && (
        <div className="accuracy-chart">
          <ResponsiveContainer width="100%" height="100%">
            <LineChart
              data={steps.map((step) => ({ step }))}
              margin={{ top: 8, right: 16, bottom: 25 }}
              aria-label="Validation accuracy by sampled training step"
            >
              <CartesianGrid vertical={false} stroke="#30363d" />
              <XAxis
                dataKey="step"
                type="number"
                domain={["dataMin", "dataMax"]}
                allowDecimals={false}
                stroke="#aab4bf"
                label={{
                  value: "Sampled training step",
                  position: "insideBottom",
                  offset: -17,
                  fill: "#aab4bf",
                }}
              />
              <YAxis
                type="number"
                domain={[0, 1]}
                width={52}
                stroke="#aab4bf"
                tickFormatter={(value) => `${Math.round(value * 100)}%`}
              />
              <Tooltip content={<AccuracyTooltip series={available} />} />
              {available.map((curve) => (
                <Line
                  key={curve.name}
                  name={curve.name}
                  data={curve.points}
                  dataKey="valAccuracy"
                  stroke={curve.stroke}
                  strokeWidth={2}
                  strokeDasharray={curve.dash}
                  dot={
                    curve.points.filter((point) => point.valAccuracy !== null)
                      .length === 1
                  }
                  isAnimationActive={false}
                />
              ))}
            </LineChart>
          </ResponsiveContainer>
        </div>
      )}
    </section>
  );
}
