import { Router } from "express";
import { getRunMetrics, listRuns } from "../controllers/runs.js";

const runsRouter = Router();

runsRouter.get("/", listRuns);
runsRouter.get("/:id/metrics", getRunMetrics);

export default runsRouter;
