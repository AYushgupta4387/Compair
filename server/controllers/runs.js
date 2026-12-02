import { getMetricPoints, getRunSummaries } from "../services/runs.js";

export function listRuns(_request, response) {
  response.json(getRunSummaries());
}

export function getRunMetrics(request, response) {
  const points = getMetricPoints(request.params.id);
  if (!points) {
    return response.status(404).json({ error: "Run not found" });
  }
  return response.json(points);
}
