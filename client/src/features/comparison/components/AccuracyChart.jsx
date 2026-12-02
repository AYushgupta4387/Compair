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
import { getRunMetrics } from "../../../api/runs.js";

const colors = ["#58a6ff", "#bc8cff"];
const formatPercent = (value) => (value * 100).toFixed(2) + "%";

export default function AccuracyChart({ pair, labels }) {
  const [curves, setCurves] = useState({});
  const [leftId, rightId] = pair.map((run) => run.id);

  useEffect(() => {
    const controller = new AbortController();
    for (const id of [leftId, rightId]) {
      getRunMetrics(id, controller.signal).then(
        (points) => {
          if (!controller.signal.aborted)
            setCurves((current) => ({ ...current, [id]: points }));
        },
        () => {
          if (!controller.signal.aborted)
            setCurves((current) => ({ ...current, [id]: null }));
        },
      );
    }
    return () => controller.abort();
  }, [leftId, rightId]);

  const series = pair.map((run, index) => {
    const points = curves[run.id];
    return {
      label: labels[index] + " · " + run.name,
      points,
      samples: points?.filter((point) => point.valAccuracy != null).length ?? 0,
      partial: run.status !== "finished",
      color: colors[index],
      dash: index === 1 ? "6 4" : undefined,
    };
  });
  const available = series.filter(({ samples }) => samples > 0);
  const steps = [
    ...new Set(
      available.flatMap(({ points }) => points.map(({ step }) => step)),
    ),
  ].sort((a, b) => a - b);

  return (
    <section className="panel">
      <h2>Validation accuracy</h2>
      <ul className="legend" aria-label="Chart series">
        {series.map(({ label, points, samples, partial, color, dash }) => (
          <li key={label}>
            <span
              aria-hidden="true"
              style={{
                borderColor: color,
                borderTopStyle: dash ? "dashed" : "solid",
              }}
            />
            {label}
            {partial && " · Partial"}
            {!samples && (
              <small role="status">
                {points === undefined
                  ? "Loading curve…"
                  : points === null
                    ? "Curve could not load."
                    : "No validation accuracy samples."}
              </small>
            )}
          </li>
        ))}
      </ul>
      {!!available.length && (
        <div className="chart">
          <ResponsiveContainer width="100%" height="100%">
            <LineChart
              data={steps.map((step) => ({ step }))}
              margin={{ right: 18, bottom: 24 }}
              aria-label="Validation accuracy by sampled training step"
            >
              <CartesianGrid stroke="#30363d" vertical={false} />
              <XAxis
                dataKey="step"
                type="number"
                domain={["dataMin", "dataMax"]}
                allowDecimals={false}
                stroke="#aab4bf"
                label={{
                  value: "Sampled training step",
                  position: "insideBottom",
                  offset: -15,
                  fill: "#aab4bf",
                }}
              />
              <YAxis
                domain={[0, 1]}
                tickFormatter={formatPercent}
                width={65}
                stroke="#aab4bf"
              />
              <Tooltip
                content={({ active, label }) =>
                  active && (
                    <div className="panel chart-tooltip">
                      <strong>Sampled step {label}</strong>
                      {available.map((curve) => {
                        const value = curve.points.find(
                          (point) => point.step === Number(label),
                        )?.valAccuracy;
                        return value == null ? null : (
                          <div key={curve.label}>
                            {curve.label} · {formatPercent(value)}
                          </div>
                        );
                      })}
                    </div>
                  )
                }
              />
              {available.map(({ label, points, samples, color, dash }) => (
                <Line
                  key={label}
                  name={label}
                  data={points}
                  dataKey="valAccuracy"
                  type="linear"
                  stroke={color}
                  strokeWidth={2}
                  strokeDasharray={dash}
                  dot={samples === 1}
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
