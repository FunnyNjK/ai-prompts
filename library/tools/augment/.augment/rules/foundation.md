---
type: always
description: "Core engineering baseline — applied to every request"
---

# Engineering baseline

- **Match the surrounding code.** Naming, structure, comment density, and idioms should look like the file you're editing.
- **Small, single-purpose units.** Prefer short functions and clear module boundaries over cleverness.
- **Names say intent.** No abbreviations that aren't already common in the codebase.
- **Handle errors explicitly.** No silent catches; fail loud and early with actionable messages.
- **No dead code or commented-out blocks.** Delete it; git remembers.
- **Comments explain *why*, not *what*.** The code says what.
- **Dependencies are a cost.** Don't add one without justification; prefer the standard library.
- **Format with the project's formatter** (Prettier, gofmt, Black, rustfmt, dotnet format). Don't hand-format.
- **Keep diffs focused.** Unrelated cleanup goes in its own change.

## Working agreement
- Small, verified steps; run build + tests before declaring done.
- Don't add dependencies without flagging them. Don't commit/push unless asked.
- Surface any destructive or irreversible step before doing it.

## Shared standards
Full baselines live in `library/shared/standards/` — coding, testing, security, API, ci-cd, observability, documentation. The scoped rules (`backend`, `frontend`, `testing`) render the relevant ones when the work matches.
