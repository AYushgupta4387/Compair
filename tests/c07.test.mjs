import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { mkdtemp, readFile, rm, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { test } from "node:test";
import { comparisonPath, readComparisonPair } from "../client/src/app/comparison-url.js";
import { compareRuns } from "../client/src/features/comparison/analysis.js";
import { loadRuns } from "../server/models/runs.js";
import { getMetricPoints, getRunSummaries } from "../server/services/runs.js";
import { getRunMetrics as metricsController } from "../server/controllers/runs.js";

const fixturePath = new URL("../server/data/experiments.json", import.meta.url);
const fields = ["step", "trainLoss", "valLoss", "valAccuracy", "learningRate"];
const statuses = ["finished", "running", "crashed"];
const point = { step: 0, trainLoss: null, valLoss: 0, valAccuracy: 0, learningRate: 0 };

function sample(id, status = "finished", accuracy = 0) {
  return {
    id, status, name: id, durationMinutes: 0, tags: [],
    params: { model: "test", optimizer: "SGD", learningRate: 0, batchSize: 1, epochs: 1 },
    summary: { bestValAccuracy: accuracy, finalValLoss: 0 },
    metrics: Object.fromEntries(fields.map((field) => [field, [point[field]]])),
  };
}

test("all 400 fixture summaries and every curve match the source", async () => {
  const path = process.env.COMPAIR_EXPERIMENTS_FILE ?? fixturePath;
  const source = JSON.parse((await readFile(path, "utf8")).replace(/^\uFEFF/, ""));
  await loadRuns();
  const summaries = getRunSummaries();
  assert.equal(summaries.length, 400);
  assert.equal(new Set(summaries.map(({ id }) => id)).size, 400);
  assert.deepEqual(statuses.map((status) => summaries.filter((run) => run.status === status).length), [353, 18, 29]);
  const sourceById = new Map(source.map((run) => [run.id, run]));
  for (const [index, summary] of summaries.entries()) {
    const { id, name, status, durationMinutes, params, tags, summary: stats, metrics } =
      sourceById.get(summary.id);
    assert.deepEqual(summary, { id, name, status, durationMinutes, params, tags, summary: stats });
    const previous = summaries[index - 1];
    if (previous) {
      assert.ok(statuses.indexOf(previous.status) <= statuses.indexOf(status));
      if (previous.status === status) {
        const previousAccuracy = previous.summary.bestValAccuracy ?? -Infinity;
        const accuracy = stats.bestValAccuracy ?? -Infinity;
        assert.ok(previousAccuracy > accuracy || (previousAccuracy === accuracy && previous.id < id));
      }
    }
    assert.deepEqual(getMetricPoints(id), metrics.step.map((_, i) =>
      Object.fromEntries(fields.map((field) => [field, metrics[field][i]])),
    ));
  }
});

test("model and controller handle ties, zero, null, empty data and invalid fixtures", async (t) => {
  const dir = await mkdtemp(join(tmpdir(), "compair-review-"));
  const file = join(dir, "runs.json");
  const oldPath = process.env.COMPAIR_EXPERIMENTS_FILE;
  process.env.COMPAIR_EXPERIMENTS_FILE = file;
  t.after(async () => {
    if (oldPath === undefined) delete process.env.COMPAIR_EXPERIMENTS_FILE;
    else process.env.COMPAIR_EXPERIMENTS_FILE = oldPath;
    await rm(dir, { recursive: true, force: true });
  });

  await assert.rejects(loadRuns(), /Cannot load experiment fixture/);
  const empty = sample("run-4", "finished", null);
  empty.metrics = Object.fromEntries(fields.map((field) => [field, []]));
  await writeFile(file, JSON.stringify([sample("run-3"), empty, sample("run-2", "running", 1), sample("run-1")]));
  await loadRuns();
  assert.deepEqual(getRunSummaries().map(({ id }) => id), ["run-1", "run-3", "run-4", "run-2"]);
  assert.deepEqual(getMetricPoints("run-1"), [point]);

  for (const [id, expected] of [["run-4", [200, []]], ["run-999", [404, { error: "Run not found" }]]]) {
    const response = {
      code: 200,
      status(code) { this.code = code; return this; },
      json(body) { return [this.code, body]; },
    };
    assert.deepEqual(metricsController({ params: { id } }, response), expected);
  }

  const invalid = [
    [[sample("run-1"), sample("run-1")], /duplicate run ID/],
    [[sample("run-1", "unknown")], /unsupported status/],
    [[{ ...sample("run-1"), summary: {} }], /summary.bestValAccuracy/],
    [[{ ...sample("run-1"), metrics: { ...sample("run-1").metrics, step: [0, 1] } }], /aligned/],
  ];
  for (const [data, message] of invalid) {
    await writeFile(file, JSON.stringify(data));
    await assert.rejects(loadRuns(), message);
    assert.equal(getRunSummaries().length, 4);
  }
});

test("Axios uses same-origin URLs, rejects invalid responses, retries and cancels", async (t) => {
  const NativeRequest = globalThis.Request;
  const nativeFetch = globalThis.fetch;
  globalThis.Request = class extends NativeRequest {
    constructor(input, options) {
      super(typeof input === "string" ? new URL(input, "https://compair.test") : input, options);
    }
  };
  const calls = [];
  let respond;
  globalThis.fetch = async (request) => {
    calls.push(request);
    return respond(request);
  };
  t.after(() => {
    globalThis.Request = NativeRequest;
    globalThis.fetch = nativeFetch;
  });

  const { listRuns, getRunMetrics } = await import("../client/src/api/runs.js");
  const { metrics, ...summary } = sample("run-1");
  const respondWith = (body, status = 200) => {
    respond = () => Response.json(body, { status });
  };
  respondWith({ error: "temporary" }, 503);
  await assert.rejects(listRuns(), { status: 503 });
  respondWith([summary]);
  assert.deepEqual(await listRuns(), [summary]);
  assert.equal(calls[1].url, "https://compair.test/api/runs");
  assert.equal(calls[1].cache, "no-cache");
  respondWith([]);
  assert.deepEqual(await listRuns(), []);
  assert.deepEqual(await getRunMetrics("run-1"), []);
  assert.equal(calls.at(-1).url, "https://compair.test/api/runs/run-1/metrics");
  respondWith([summary, summary]);
  await assert.rejects(listRuns(), /duplicate summaries/);
  respondWith([{ ...summary, summary: { bestValAccuracy: "0", finalValLoss: null } }]);
  await assert.rejects(listRuns(), /invalid/);
  respond = () => new Response("<html>fallback</html>", { status: 200 });
  await assert.rejects(listRuns(), { code: "ERR_BAD_RESPONSE" });
  respondWith([point]);
  assert.deepEqual(await getRunMetrics("run-1"), [point]);
  for (const points of [[point, point], [{ ...point, step: -1 }], [{ ...point, valAccuracy: "0" }]]) {
    respondWith(points);
    await assert.rejects(getRunMetrics("run-1"), /invalid curve samples/);
  }
  const before = calls.length;
  await assert.rejects(getRunMetrics("missing"), /Invalid run ID/);
  assert.equal(calls.length, before);
  respond = (request) => new Promise((_, reject) => {
    request.signal.addEventListener("abort", () => reject(request.signal.reason), { once: true });
  });
  const controller = new AbortController();
  const pending = getRunMetrics("run-1", { signal: controller.signal });
  await new Promise((resolve) => setImmediate(resolve));
  controller.abort();
  await assert.rejects(pending, { code: "ERR_CANCELED" });

  respondWith([point]);
  await t.test("metrics rejects a non-string ID before sending a request", async () => {
    const requestCount = calls.length;
    await assert.rejects(getRunMetrics(["run-1"]), /Invalid run ID/);
    assert.equal(calls.length, requestCount);
  });
});

test("routing sends API traffic to Express before the Comparison fallback", () => {
  const { default: vite } = spawnConfig("./client/vite.config.js");
  assert.deepEqual(vite.server.proxy, { "/api": "https://api.example.test" });
  assert.deepEqual(vite.preview.proxy, vite.server.proxy);
  const { config } = spawnConfig("./client/vercel.ts");
  assert.deepEqual(config.rewrites, [
    { source: "/api/:path*", destination: "https://api.example.test/api/:path*" },
    { source: "/comparison", destination: "/index.html" },
  ]);
  for (const origin of ["", "http://api.example.test", "https://api.example.test/api"]) {
    const result = runConfig("./client/vercel.ts", origin);
    assert.equal(result.status, 1);
    assert.match(result.stderr, /Set COMPAIR_API_ORIGIN|must be an HTTPS origin/);
  }
});

function runConfig(path, origin) {
  return spawnSync(process.execPath, ["--input-type=module", "-e",
    "console.log(JSON.stringify(await import(process.argv[1])))", path], {
    cwd: new URL("../", import.meta.url),
    env: { ...process.env, COMPAIR_API_ORIGIN: origin },
    encoding: "utf8",
  });
}

function spawnConfig(path) {
  if (path.endsWith("vite.config.js")) {
    const result = spawnSync(process.execPath, ["--input-type=module", "-e",
      "const {default: {server, preview}} = await import('./client/vite.config.js'); console.log(JSON.stringify({default: {server, preview}}))"], {
      cwd: new URL("../", import.meta.url),
      env: { ...process.env, COMPAIR_API_ORIGIN: "https://api.example.test" },
      encoding: "utf8",
    });
    assert.equal(result.status, 0, result.stderr);
    return JSON.parse(result.stdout);
  }
  const result = runConfig(path, "https://api.example.test");
  assert.equal(result.status, 0, result.stderr);
  return JSON.parse(result.stdout);
}

test("comparison links preserve order and reject missing, duplicate and malformed IDs", () => {
  const read = (query) => readComparisonPair(new URLSearchParams(query));
  assert.deepEqual(read(new URL(comparisonPath(["run-2", "run-1"]), "https://compair.test").search), ["run-2", "run-1"]);
  assert.equal(read(""), null);
  for (const query of ["a=run-1", "a=run-1&b=run-1", "a=run-1&a=run-2&b=run-3", "a=other&b=run-1"]) {
    assert.deepEqual(read(query), []);
  }
});

test("comparison keeps raw precision and identifies ties, missing values and provisional leaders", () => {
  const left = sample("run-1", "running", 0.900001);
  const right = sample("run-2", "finished", 0.900002);
  assert.equal(compareRuns(left, right).accuracy.outcome, "b");
  assert.equal(compareRuns(left, right).accuracy.provisional, true);
  assert.equal(compareRuns(left, right).loss.outcome, "tie");
  right.summary.finalValLoss = null;
  right.params.dropout = 0;
  assert.equal(compareRuns(left, right).loss.outcome, "unavailable");
  assert.equal(compareRuns(left, right).settings.find(({ key }) => key === "dropout").changed, true);
});
