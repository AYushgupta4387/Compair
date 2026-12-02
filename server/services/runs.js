import { findRun, getRuns } from "../models/runs.js";

const statusOrder = { finished: 0, running: 1, crashed: 2 };

function compareRuns(left, right) {
  const byStatus = statusOrder[left.status] - statusOrder[right.status];
  if (byStatus) return byStatus;

  const leftAccuracy = left.summary.bestValAccuracy ?? -Infinity;
  const rightAccuracy = right.summary.bestValAccuracy ?? -Infinity;
  if (leftAccuracy !== rightAccuracy) return rightAccuracy - leftAccuracy;
  return left.id.localeCompare(right.id, "en");
}

export function getRunSummaries() {
  return getRuns()
    .map(({ id, name, status, durationMinutes, params, tags, summary }) => ({
      id,
      name,
      status,
      durationMinutes,
      params,
      tags,
      summary,
    }))
    .sort(compareRuns);
}

export function getMetricPoints(id) {
  const metrics = findRun(id)?.metrics;
  return metrics?.step.map((step, index) => ({
    step,
    trainLoss: metrics.trainLoss[index],
    valLoss: metrics.valLoss[index],
    valAccuracy: metrics.valAccuracy[index],
    learningRate: metrics.learningRate[index],
  }));
}
