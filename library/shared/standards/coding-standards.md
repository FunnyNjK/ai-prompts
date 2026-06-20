# Coding Standards

Tool-neutral baseline. Reference from context files and instruction rules; override per-stack where a language convention differs.

- **Match the surrounding code.** Naming, structure, comment density, and idioms should look like the file you're editing.
- **Small, single-purpose units.** Prefer short functions and clear module boundaries over cleverness.
- **Names say intent.** No abbreviations that aren't already common in the codebase.
- **Handle errors explicitly.** No silent catches; fail loud and early with actionable messages (see [error-handling-standards](error-handling-standards.md)).
- **No dead code or commented-out blocks.** Delete it; git remembers.
- **Comments explain *why*, not *what*.** The code says what.
- **Dependencies are a cost.** Don't add one without justification; prefer the standard library.
- **Format with the project's formatter** (Prettier, gofmt, Black/ruff, rustfmt, dotnet format). Don't hand-format.
- **Keep diffs focused.** Unrelated cleanup goes in its own change.

## Complexity heuristics (smells, not hard limits)

- **Function > ~40 lines** or doing more than one thing → split it.
- **Nesting > 3 levels** → use guard clauses / early returns to flatten.
- **> ~4 parameters** → pass an options object/struct.
- **Cyclomatic complexity > ~10** (many branches) → extract decisions into named helpers.
- **A comment explaining a block** → that block usually wants to be a named function.

## Per-language notes

- **TypeScript** — `strict` on; no `any` (prefer `unknown` + narrowing). Prefer `type`/`interface` over inline shapes; `readonly` and `const`. Avoid `!` non-null assertions.
- **Python** — type hints on public functions; follow PEP 8 via ruff/Black. Prefer dataclasses/`pydantic` over loose dicts; use context managers for resources.
- **Go** — handle every `error` (`if err != nil`); wrap with `fmt.Errorf("...: %w", err)`. Accept interfaces, return structs; keep zero values usable.
- **C#** — nullable reference types enabled; `async`/`await` end-to-end (no `.Result`/`.Wait()`); prefer `record` for immutable data; dispose with `using`.
