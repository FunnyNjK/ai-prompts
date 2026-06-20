<!-- JetBrains AI Assistant rule. Register in Settings | Tools | AI Assistant | Rules: add this file and set Rule type = Always (this baseline should apply to every chat). -->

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

## Scoped rules
This baseline applies everywhere. The companion rules in this folder narrow the focus for specific kinds of work — register `backend.md`, `frontend.md`, and `testing.md` as **By file patterns** rules so they attach only to the relevant files.
