# Open questions

| ID | Question and impact | Options and recommendation | Blocks |
| --- | --- | --- | --- |
| Q1 | Do any interview or starter-kit terms limit publication of the verified fixture or generated JSON? | The supplied fixture passed local checks. The kit README describes deploying or replacing the mock server, and it does not explicitly address public redistribution of the JSON as standalone files. Prefer a static snapshot if permitted. If not, confirm an approved delivery option before public deployment. A server still requires permission to expose its data. | Public release. |
| Q4 | Which client router and route fallback should serve shared URLs? | Vercel is confirmed. Prefer history URLs and a Comparison route fallback, then verify JSON URLs still serve files. | Release configuration. |
| Q5 | Which icon implementation should we use? | Recharts is confirmed for the chart. Keep the existing Octicon design reference and choose the smallest compatible implementation. | Icon tooling only. |

The earlier mock shows only finished runs and an inline comparison. The confirmed product puts all runs on Home and comparison on its own screen. The draft plan predates this spec review and remains a proposal. Resolve the questions above before treating the related tickets as ready.
