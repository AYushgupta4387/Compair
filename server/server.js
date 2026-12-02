import express from "express";
import cors from "cors";
import { loadRuns } from "./models/runs.js";
import runsRouter from "./routes/runs.js";

const app = express();
const port = Number(process.env.PORT ?? 3001);
const host = process.env.HOST ?? "127.0.0.1";
const origins = process.env.FRONTEND_ORIGIN
  ? [process.env.FRONTEND_ORIGIN]
  : ["http://localhost:5173", "http://127.0.0.1:5173"];

await loadRuns();

app.use("/api/runs", cors({ origin: origins, methods: ["GET"] }), runsRouter);

const server = app.listen(port, host, (error) => {
  if (error) throw error;
  console.log(
    `Compair API listening on ${host}:${server.address().port}`,
  );
});
