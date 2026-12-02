import assert from "node:assert/strict";
import { spawn } from "node:child_process";
import { mkdtemp, readFile, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { setTimeout as delay } from "node:timers/promises";

const processes = [];
const profile = await mkdtemp(join(tmpdir(), "compair-chromium-"));
function start(executable, args, env = {}) {
  const child = spawn(executable, args, { env: { ...process.env, ...env }, stdio: "ignore" });
  processes.push(child);
}

async function until(check) {
  for (let attempt = 0; attempt < 100; attempt++) {
    try {
      const value = await check();
      if (value) return value;
    } catch (error) {
      if (attempt === 99) throw error;
    }
    await delay(100);
  }
  throw new Error("Timed out waiting for browser or server state.");
}

const app = "http://127.0.0.1:43817";
const api = "http://127.0.0.1:43818";
let socket;
try {
  start(process.execPath, ["server/server.js"], { PORT: "43818" });
  start(process.execPath, ["client/node_modules/vite/bin/vite.js", "preview", "client", "--host", "127.0.0.1", "--port", "43817", "--strictPort"], { COMPAIR_API_ORIGIN: api });
  start(process.env.CHROMIUM_EXE ?? "C:/Program Files/Google/Chrome/Application/chrome.exe",
    ["--headless=new", "--disable-gpu", "--no-first-run", "--remote-debugging-port=0", `--user-data-dir=${profile}`, "about:blank"]);
  const port = (await until(() => readFile(join(profile, "DevToolsActivePort"), "utf8"))).split(/\r?\n/)[0];
  const [page] = await (await fetch(`http://127.0.0.1:${port}/json/list`)).json();
  socket = new WebSocket(page.webSocketDebuggerUrl);
  await new Promise((resolve, reject) => {
    socket.addEventListener("open", resolve, { once: true });
    socket.addEventListener("error", reject, { once: true });
  });
  let sequence = 0;
  const pending = new Map();
  const requests = [];
  let failList = false;
  let failCurve = "";
  socket.addEventListener("message", ({ data }) => {
    const message = JSON.parse(data);
    if (message.id) {
      pending.get(message.id)(message);
      pending.delete(message.id);
    }
    if (message.method === "Network.requestWillBeSent") requests.push(message.params.request.url);
    if (message.method === "Fetch.requestPaused") {
      const { request, requestId } = message.params;
      if ((failList && request.url === app + "/api/runs") || (failCurve && request.url.endsWith(failCurve))) {
        failList = false;
        void send("Fetch.fulfillRequest", { requestId, responseCode: 503, body: Buffer.from("{}").toString("base64") });
      } else void send("Fetch.continueRequest", { requestId });
    }
  });
  function send(method, params = {}) {
    const id = ++sequence;
    return new Promise((resolve, reject) => {
      pending.set(id, (message) => message.error ? reject(new Error(message.error.message)) : resolve(message.result));
      socket.send(JSON.stringify({ id, method, params }));
    });
  }
  async function evaluate(expression) {
    const result = await send("Runtime.evaluate", { expression, returnByValue: true });
    if (result.exceptionDetails) throw new Error(result.exceptionDetails.exception.description);
    return result.result.value;
  }
  const click = (selector) => evaluate(`document.querySelector(${JSON.stringify(selector)}).click()`);
  const text = (value) => until(() => evaluate(`document.body.innerText.includes(${JSON.stringify(value)})`));
  const navigate = (path) => send("Page.navigate", { url: app + path });
  await send("Network.enable");
  await send("Fetch.enable", { patterns: [{ urlPattern: app + "/api/*" }] });
  const runs = await until(async () => {
    const response = await fetch(app + "/api/runs");
    return response.ok && response.json();
  });
  assert.equal(runs.length, 400);
  assert.equal((await fetch(app + "/api/runs/run-99999/metrics")).status, 404);
  failList = true;
  await navigate("/");
  await text("Couldn't load the training runs.");
  await evaluate("[...document.querySelectorAll('button')].find(button => button.textContent === 'Retry').click()");
  await text("400 runs");
  assert.deepEqual(await evaluate("[...document.querySelectorAll('.run-id')].map(node => node.textContent)"), runs.map(({ id }) => id));
  await evaluate(`for (const [index, value] of [[0, 'finished'], [1, ${JSON.stringify(runs[0].params.model)}]]) {
    const select = document.querySelectorAll('select')[index];
    select.value = value;
    select.dispatchEvent(new Event('change', { bubbles: true }));
  }`);
  const expected = runs.filter((run) => run.status === "finished" && run.params.model === runs[0].params.model);
  await text(`${expected.length} of 400 runs`);
  await evaluate("[...document.querySelectorAll('th button')].find(button => button.textContent.includes('Training duration')).click()");
  await text("Sorted by training duration");
  assert.deepEqual(await evaluate("[...document.querySelectorAll('.run-id')].map(node => node.textContent)"),
    [...expected].sort((a, b) => a.durationMinutes - b.durationMinutes).map(({ id }) => id));
  await evaluate("[...document.querySelectorAll('button')].find(button => button.textContent === 'Reset view').click()");
  await click("tbody tr:first-child input");
  await evaluate("document.querySelectorAll('tbody input')[1].focus()");
  await send("Input.dispatchKeyEvent", { type: "keyDown", key: " ", code: "Space", windowsVirtualKeyCode: 32 });
  await send("Input.dispatchKeyEvent", { type: "keyUp", key: " ", code: "Space", windowsVirtualKeyCode: 32 });
  await text("2 of 2 selected");
  await evaluate("document.querySelectorAll('tbody input')[2].click()");
  assert.equal(await evaluate("document.querySelectorAll('tbody input:checked').length"), 2);
  await click(".compare-button");
  await text("Training settings");
  assert.equal(await evaluate("location.search"), `?a=${runs[0].id}&b=${runs[1].id}`);
  await until(() => evaluate("document.querySelectorAll('.recharts-line-curve').length === 2"));
  await send("Page.reload");
  await text("Training settings");
  const partial = runs.find((run) => run.status === "running");
  failCurve = `/api/runs/${partial.id}/metrics`;
  await navigate(`/comparison?a=${runs[0].id}&b=${partial.id}`);
  await text("Curve could not load.");
  await text("Training settings");
  await until(() => evaluate("document.querySelectorAll('.recharts-line-curve').length === 1"));
  const overflow = [];
  for (const width of [1280, 768, 375]) {
    await send("Emulation.setDeviceMetricsOverride", { width, height: 720, deviceScaleFactor: 1, mobile: false });
    await until(() => evaluate(`innerWidth === ${width}`));
    await delay(250);
    const scrollWidth = await evaluate("document.documentElement.scrollWidth");
    if (scrollWidth > width) overflow.push({ width, scrollWidth });
  }
  for (const query of ["a=run-1", "a=run-1&b=run-1", `a=${runs[0].id}&b=run-99999`]) {
    await navigate("/comparison?" + query);
    await text("This link does not identify two available runs.");
  }
  assert.ok(requests.includes(app + "/api/runs"));
  assert.ok(requests.includes(app + `/api/runs/${runs[0].id}/metrics`));
  assert.ok(!requests.some((url) => url.startsWith(api) || url.includes("/data/")));
  assert.deepEqual(overflow, [], "Comparison should contain horizontal scrolling at each supported width");
  console.log("Passed Chromium checks for browse, filter, sort, retry, pointer and keyboard selection, direct links, refresh, failed curve, invalid pairs, and responsive containment.");
} finally {
  socket?.close();
  for (const child of processes.reverse()) child.kill();
  await rm(profile, { recursive: true, force: true, maxRetries: 5 }).catch(() => {});
}
