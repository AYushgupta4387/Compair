# Decisions

- **Problem 4 — Find the best training run.** This is the interview project, selected from the four challenges in the engineering brief.
- **Two-screen dashboard.** Home contains the table of all 400 runs. Comparison shows any two selected runs. Both screens share a sidebar with Home and Comparison as its two entries. Detailed comparison is limited to two runs for this build.
- **Build constraints.** Use React, target a three-hour build window, and use a compact dark interface with readable data tables.
- **Design reference.** Use GitHub's Actions, Issues, and Compare views and Primer's product patterns as references for the compact dark dashboard. Apply those patterns to Compair's experiment workflow and visual identity. See [design.md](specs/design.md).
- **Starter kit.** Express serves the original fixture as a validated read-only snapshot and owns the default ranking. The React build can run independently. Public deployment needs an approved fixture source.
- **API routing.** The browser uses same-origin API requests. Vite proxies them locally and Vercel rewrites them to a separately hosted Express origin. Release requires an HTTPS backend origin and an approved fixture on that host.
- **Browser data requests.** Use one Axios client for summaries and curves. Its fetch adapter preserves cache revalidation on retry and supports cancellation when the view or pair changes.
- **Ranking.** Show finished, running, then crashed runs, ranked within each group by peak validation accuracy. Label leaders based on incomplete results provisional.
- **Home table.** Use TanStack Table for client-side status and model filters and interactive column sorting. Reset view restores the default ranking and clears filters while preserving selection.
- **Shareable comparisons.** Include direct links that restore both selected runs in order.
- **Comparison URLs.** Use `/comparison?a=<run-id>&b=<run-id>`. A valid pair restores the session selection. Incomplete, duplicate, or unknown IDs show a recovery link to Home.
- **Tools.** Use Recharts for the chart and Vercel for deployment.
- **React scaffold.** Use Vite, JavaScript, React Router, and Primer Octicons. History URLs support direct comparison links.
- **App directories.** Keep the Vite package and frontend deployment configuration in `client/` and the Express package in `server/`. Both packages install and run independently. Set the Vercel project Root Directory to `client`.
- **Development workflow.** Define and review the specs first, implement one vertical slice at a time, and independently verify each ticket against its acceptance criteria.

Update this file when a decision is made or changed. Keep each entry to the choice, its reason, and any material trade-off or scope cut.
