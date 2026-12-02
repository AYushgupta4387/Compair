async function getArray(path, signal) {
  const response = await fetch("/api/" + path, { signal, cache: "no-cache" });
  if (!response.ok) throw new Error("Request failed");
  const data = await response.json();
  if (!Array.isArray(data)) throw new Error("Expected an array");
  return data;
}

export async function listRuns(signal) {
  const runs = await getArray("runs", signal);
  if (
    !runs.every(
      (run) =>
        typeof run?.id === "string" &&
        typeof run.name === "string" &&
        typeof run.params?.model === "string" &&
        run.summary,
    )
  ) {
    throw new Error("Invalid run summaries");
  }
  return runs;
}

export async function getRunMetrics(id, signal) {
  const points = await getArray(
    "runs/" + encodeURIComponent(id) + "/metrics",
    signal,
  );
  if (
    !points.every(
      (point) =>
        Number.isInteger(point?.step) &&
        (point.valAccuracy === null || Number.isFinite(point.valAccuracy)),
    )
  ) {
    throw new Error("Invalid validation accuracy samples");
  }
  return points;
}
