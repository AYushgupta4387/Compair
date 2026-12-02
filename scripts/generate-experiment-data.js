import { mkdir, readFile, readdir, rm, writeFile } from "node:fs/promises";
import { join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const projectRoot = fileURLToPath(new URL("../", import.meta.url));
const outputDirectory = join(projectRoot, "public", "data");
const metricFields = [
  "step",
  "trainLoss",
  "valLoss",
  "valAccuracy",
  "learningRate",
];
const statuses = new Set(["finished", "running", "crashed"]);

async function readFixture() {
  const paths = process.env.COMPAIR_EXPERIMENTS_FILE
    ? [resolve(process.env.COMPAIR_EXPERIMENTS_FILE)]
    : [
        join(projectRoot, "data", "experiments.json"),
        resolve(projectRoot, "../../starter-kit/data/experiments.json"),
      ];

  for (const path of paths) {
    try {
      const contents = await readFile(path, "utf8");
      return { path, runs: JSON.parse(contents.replace(/^\uFEFF/, "")) };
    } catch (error) {
      if (error.code !== "ENOENT") {
        throw new Error(`Cannot read fixture ${path}: ${error.message}`);
      }
    }
  }

  throw new Error(
    `Fixture not found. Checked ${paths.join(", ")}. Set COMPAIR_EXPERIMENTS_FILE or place the starter fixture at data/experiments.json.`,
  );
}

function convertRuns(runs) {
  if (!Array.isArray(runs))
    throw new Error("Expected the fixture to contain an array of runs.");

  const ids = new Set();

  return runs.map((run, index) => {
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

    const points = metrics.step.map((step, sample) => {
      if (
        !Number.isInteger(step) ||
        step < 0 ||
        (sample > 0 && step <= metrics.step[sample - 1])
      ) {
        throw new Error(
          `${id}: metrics.step must contain strictly ascending nonnegative integers (sample ${sample}).`,
        );
      }
      return Object.fromEntries(
        metricFields.map((field) => [field, metrics[field][sample]]),
      );
    });

    return {
      run: { id, name, status, durationMinutes, params, tags, summary },
      points,
    };
  });
}

async function generate() {
  const { path, runs } = await readFixture();
  let experiments;
  try {
    experiments = convertRuns(runs);
  } catch (error) {
    throw new Error(`Invalid fixture ${path}: ${error.message}`);
  }

  const curves = join(outputDirectory, "metrics");
  await mkdir(curves, { recursive: true });
  const filenames = new Set();
  for (const { run, points } of experiments) {
    const filename = `${run.id}.json`;
    filenames.add(filename);
    await writeFile(join(curves, filename), JSON.stringify(points) + "\n");
  }

  await writeFile(
    join(outputDirectory, "runs.json"),
    JSON.stringify(experiments.map(({ run }) => run)) + "\n",
  );
  for (const filename of await readdir(curves)) {
    if (/^run-\d+\.json$/.test(filename) && !filenames.has(filename)) {
      await rm(join(curves, filename), { force: true });
    }
  }
  console.log(
    `Generated ${experiments.length} run summaries and curves from ${path}.`,
  );
}

try {
  await generate();
} catch (error) {
  console.error(`Experiment data generation failed: ${error.message}`);
  process.exitCode = 1;
}
