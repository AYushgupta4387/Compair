# Data and storage

The proposed MVP publishes a read-only snapshot of the supplied fixture. It needs no database or user records. The [supplied fixture](../../../starter-kit/data/experiments.json) was verified locally. It contains 400 unique IDs, with 353 finished, 18 running, and 29 crashed. Both summary values are null for the 29 crashed runs and present for all others.

| Entity | Fields and relationships |
| --- | --- |
| Run summary | Unique string `id`, string `name`, status enum `finished\|running\|crashed`, numeric `durationMinutes`, and string-array `tags`. `params` contains string model and optimizer, numeric learningRate, batchSize, and epochs, and optional numeric dropout. The fixture omits dropout in 24 runs. Both `summary.bestValAccuracy` and `summary.finalValLoss` are numbers or null. |
| Metric point | Belongs to one run through the curve asset's run ID. `step` is a nonnegative integer sample index. `trainLoss`, `valLoss`, `valAccuracy`, and `learningRate` carry source numeric values. The supplied fixture has five aligned arrays per run, with 40–200 points, no null point values, and strictly ascending steps. |

The proposed conversion preserves fixture identifiers and numeric precision, validates unique run IDs, supported statuses, and aligned source metric arrays, and emits strictly ascending steps. Accuracy is a fraction used for percent display. Final loss means the last recorded validation loss. An empty point array is representable. Never infer missing measurements or fill a partial series past its last point. The UI uses neither relative age nor synthetic timestamps for ranking.

Run `npm run generate:data` to regenerate the local snapshot. Dev and production builds run the same generator automatically. It reads `COMPAIR_EXPERIMENTS_FILE` when set, otherwise tries `data/experiments.json` and the supplied sibling starter-kit location. The fixture and generated output are ignored by Git. A remote build will need an approved fixture source.
