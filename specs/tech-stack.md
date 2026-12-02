# Technology stack

| Area              | Status                     | Choice and trade-off                                                                                                                                                                                                                                                     |
| ----------------- | -------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| UI                | Confirmed                  | React for both screens and shared selection.                                                                                                                                                                                                                             |
| Run table | Implemented | Native HTML table with TanStack Table sorting and filtering. |
| Build and styling | Implemented in C01         | Vite, JavaScript, npm, and plain CSS with shared design tokens. Node.js 24.x is the development and build target.                                                                                                                                                        |
| Routing           | Implemented locally in C01 | React Router in history mode for the two URLs. Vercel needs a route fallback.                                                                                                                                                                                            |
| State             | Proposed                   | React state for the Home selection and shared summary read. Comparison uses ordered run IDs in its URL so fresh visits and refresh restore a valid pair.                                                                                                                 |
| Data and backend | Implemented locally in C07 | Express serves ranked summaries and curves from a validated JSON snapshot. Vite proxies browser API requests. |
| Chart | Implemented | Recharts displays the two validation accuracy series. |
| Testing           | Pending tooling            | Automated data and analysis checks, UI integration, and browser verification. Prefer the smallest compatible setup that covers [testing.md](testing.md).                                                                                                                 |
| Deployment | Vercel confirmed | Vercel serves React and forwards API traffic to the Express origin. GitHub is the source repository. |

The MVP has no need for a database service, authentication vendor, AI integration, or separate storage account. Runtime versions, package versions, and host configuration belong in implementation planning after approval.
