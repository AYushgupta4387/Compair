const settingLabels = {
  model: "Model",
  optimizer: "Optimizer",
  learningRate: "Learning rate",
  batchSize: "Batch size",
  epochs: "Epochs",
  dropout: "Dropout",
};

function compareMetric(values, higherIsBetter, provisional) {
  const [left, right] = values;
  if (left == null || right == null) return { values, outcome: "unavailable" };
  if (left === right) return { values, outcome: "tie", provisional };
  return {
    values,
    outcome: left > right === higherIsBetter ? "a" : "b",
    gap: Math.abs(left - right),
    provisional,
  };
}

export function compareRuns(left, right) {
  const pair = [left, right];
  const provisional = pair.some((run) => run.status !== "finished");
  return {
    accuracy: compareMetric(
      pair.map((run) => run.summary.bestValAccuracy),
      true,
      provisional,
    ),
    loss: compareMetric(
      pair.map((run) => run.summary.finalValLoss),
      false,
      provisional,
    ),
    duration: compareMetric(
      pair.map((run) => run.durationMinutes),
      false,
      provisional,
    ),
    settings: Object.entries(settingLabels).map(([key, label]) => ({
      key,
      label,
      values: [left.params[key], right.params[key]],
      changed: left.params[key] !== right.params[key],
    })),
  };
}
