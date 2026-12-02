# Technology stack

| Area | Status | Choice and trade-off |
| --- | --- | --- |
| UI | Confirmed | React for both screens and shared selection. |
| Build and styling | Proposed | Vite, JavaScript, npm, and plain CSS with shared design tokens. TypeScript remains an alternative if setup and fixture modeling fit the timebox. |
| Routing | Proposed | Client-side history routing for the two URLs. Router package remains open. The host needs a route fallback. |
| State | Proposed | React state for the Home selection and shared summary read. Comparison uses ordered run IDs in its URL so fresh visits and refresh restore a valid pair. |
| Data and backend | Proposed | Build-time fixture conversion and static JSON. The starter mock server is an alternative if source data or redistribution constraints make static delivery unsuitable. Static delivery avoids operating a separate server and publishes a fixed dataset with each build. |
| Chart and icons | Recharts confirmed | Use Recharts for the two-series chart. The existing design specifies Octicons as the visual reference. |
| Testing | Pending tooling | Automated data and analysis checks, UI integration, and browser verification. Prefer the smallest compatible setup that covers [testing.md](testing.md). |
| Deployment | Vercel confirmed | Serve the app and proposed JSON assets together. Configure the Comparison route to load the SPA on direct visits. GitHub is the source repository. |

The MVP has no need for a database service, authentication vendor, AI integration, or separate storage account. Runtime versions, package versions, and host configuration belong in implementation planning after approval.
