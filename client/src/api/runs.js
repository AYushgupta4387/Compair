import axios from "axios";

const runData = axios.create({
  baseURL: "/api/",
  adapter: "fetch",
  fetchOptions: { cache: "no-cache" },
  responseType: "json",
  transitional: { silentJSONParsing: false },
});

const statuses = new Set(["finished", "running", "crashed"]);

function isRunSummary(run) {
  const params = run?.params;
  const summary = run?.summary;

  return (
    typeof run?.id === "string" &&
    /^run-\d+$/.test(run.id) &&
    typeof run.name === "string" &&
    statuses.has(run.status) &&
    Number.isFinite(run.durationMinutes) &&
    typeof params?.model === "string" &&
    typeof params?.optimizer === "string" &&
    Number.isFinite(params.learningRate) &&
    Number.isFinite(params.batchSize) &&
    Number.isFinite(params.epochs) &&
    (params.dropout === undefined || Number.isFinite(params.dropout)) &&
    Array.isArray(run.tags) &&
    run.tags.every((tag) => typeof tag === "string") &&
    (summary?.bestValAccuracy === null ||
      Number.isFinite(summary?.bestValAccuracy)) &&
    (summary?.finalValLoss === null || Number.isFinite(summary?.finalValLoss))
  );
}

export async function listRuns({ signal } = {}) {
  const { data: runs } = await runData.get("runs", { signal });
  if (
    !Array.isArray(runs) ||
    !runs.every(isRunSummary) ||
    new Set(runs.map((run) => run.id)).size !== runs.length
  ) {
    throw new Error("The run list contains invalid or duplicate summaries.");
  }
  return runs;
}

const metricFields = ["trainLoss", "valLoss", "valAccuracy", "learningRate"];

export async function getRunMetrics(id, { signal } = {}) {
  if (typeof id !== "string" || !/^run-\d+$/.test(id)) {
    throw new Error("Invalid run ID.");
  }

  const { data: points } = await runData.get(`runs/${id}/metrics`, { signal });
  if (
    !Array.isArray(points) ||
    !points.every(
      (point, index) =>
        Number.isInteger(point?.step) &&
        point.step >= 0 &&
        (index === 0 || point.step > points[index - 1]?.step) &&
        metricFields.every(
          (field) => point[field] === null || Number.isFinite(point[field]),
        ),
    )
  )
    throw new Error("The run contains invalid curve samples.");

  return points;
}
