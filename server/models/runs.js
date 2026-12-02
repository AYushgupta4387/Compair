import { readFile } from "node:fs/promises";
import { resolve } from "node:path";
import { fileURLToPath } from "node:url";

const metricFields = [
  "step",
  "trainLoss",
  "valLoss",
  "valAccuracy",
  "learningRate",
];
const statuses = new Set(["finished", "running", "crashed"]);
const runsById = new Map();

function validateRuns(runs) {
  if (!Array.isArray(runs))
    throw new Error("Expected the fixture to contain an array of runs.");

  const ids = new Set();

  for (const [index, run] of runs.entries()) {
    const id = run?.id;
    if (typeof id !== "string" || !/^run-\d+$/.test(id)) {
      throw new Error(`Run at index ${index}: expected an ID like run-0399.`);
    }
    if (ids.has(id)) throw new Error(`${id}: duplicate run ID.`);
    ids.add(id);

    const { name, status, durationMinutes, params, tags, summary, metrics } =
      run;
    if (!statuses.has(status))
      throw new Error(`${id}: unsupported status ${JSON.stringify(status)}.`);
    if (
      typeof name !== "string" ||
      !Number.isFinite(durationMinutes) ||
      typeof params?.model !== "string" ||
      typeof params?.optimizer !== "string" ||
      !["learningRate", "batchSize", "epochs"].every((field) =>
        Number.isFinite(params[field]),
      ) ||
      (Object.hasOwn(params, "dropout") && !Number.isFinite(params.dropout)) ||
      !Array.isArray(tags) ||
      !tags.every((tag) => typeof tag === "string")
    ) {
      throw new Error(`${id}: invalid run name, duration, settings, or tags.`);
    }
    for (const field of ["bestValAccuracy", "finalValLoss"]) {
      const value = summary?.[field];
      if (value !== null && !Number.isFinite(value)) {
        throw new Error(
          `${id}: summary.${field} must be a finite number or null.`,
        );
      }
    }

    for (const field of metricFields) {
      const values = metrics?.[field];
      if (!Array.isArray(values) || values.length !== metrics.step.length) {
        throw new Error(
          `${id}: metrics.${field} must be an array aligned with metrics.step.`,
        );
      }
      if (
        field !== "step" &&
        !values.every((value) => value === null || Number.isFinite(value))
      ) {
        throw new Error(
          `${id}: metrics.${field} must contain finite numbers or null.`,
        );
      }
    }

    for (const [index, step] of metrics.step.entries()) {
      if (
        !Number.isInteger(step) ||
        step < 0 ||
        (index > 0 && step <= metrics.step[index - 1])
      ) {
        throw new Error(
          `${id}: metrics.step must contain strictly ascending nonnegative integers (sample ${index}).`,
        );
      }
    }
  }
}

export async function loadRuns() {
  const override = process.env.COMPAIR_EXPERIMENTS_FILE;
  const path = override
    ? resolve(override)
    : fileURLToPath(new URL("../data/experiments.json", import.meta.url));

  try {
    const contents = await readFile(path, "utf8");
    const runs = JSON.parse(contents.replace(/^\uFEFF/, ""));
    validateRuns(runs);
    runsById.clear();
    for (const run of runs) runsById.set(run.id, run);
  } catch (error) {
    throw new Error(
      `Cannot load experiment fixture ${path}: ${error.message}`,
      {
        cause: error,
      },
    );
  }
}

export function getRuns() {
  return Array.from(runsById.values());
}

export function findRun(id) {
  return runsById.get(id);
}
