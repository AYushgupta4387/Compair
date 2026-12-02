# Compair

Compair is a read-only React dashboard for Problem 4, **Find the best training run**. A researcher, ML engineer, or data scientist reviewing 400 runs needs to find candidates and decide which configuration to take forward. Ranking helps narrow the list. A paired view shows whether the metric gap is worth the training time and which settings differ.

## Scope and success

Home makes all 400 supplied runs browsable. Comparison shows any two distinct runs chosen from Home. Both screens share a sidebar with Home and Comparison. The interface is compact and dark. Success means a reviewer can start from the deployed Home page and explain a choice using observed validation results, duration, curves, and settings.

The build includes a default ranking, interactive column sorting, status and model filters, one validation accuracy chart, and shareable comparison URLs. Editing runs, authentication, exports, additional datasets, and comparisons of three or more runs are outside this build.

## Reading guide

| File                                   | Purpose                                           |
| -------------------------------------- | ------------------------------------------------- |
| [overview.md](overview.md)             | Product context, scope, and reading order         |
| [requirements.md](requirements.md)     | Priorities, behavior, and acceptance criteria     |
| [user-flows.md](user-flows.md)         | Researcher journeys and recovery                  |
| [design.md](design.md)                 | Design source, references, and verification notes |
| [architecture.md](architecture.md)     | Module boundaries and dependencies                |
| [data-flows.md](data-flows.md)         | End-to-end technical flows                        |
| [database.md](database.md)             | Fixture and storage contract                      |
| [api.md](api.md)                       | Read interfaces and proposed delivery contracts   |
| [tech-stack.md](tech-stack.md)         | Confirmed and proposed technology choices         |
| [constraints.md](constraints.md)       | Delivery limits, exclusions, and risks            |
| [testing.md](testing.md)               | Verification against requirements                 |
| [decisions.md](decisions.md)           | Decision index and rationale                      |
| [open-questions.md](open-questions.md) | Recommendations awaiting agreement                |
