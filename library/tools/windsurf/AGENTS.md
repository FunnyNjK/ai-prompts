# AGENTS.md

> Project instructions for Windsurf (and any AGENTS.md-aware tool). Replace placeholders; keep it concise.

## What this project is
<One or two sentences.>

## Stack & commands
- Stack: <language / framework / datastore>
- Install: `<…>` · Run: `<…>` · Test: `<…>` · Lint/typecheck: `<…>` · Build: `<…>`

## Conventions
- Match existing patterns in the file you're editing.
- Engineering baselines: coding, testing, security, API (see `.windsurf/rules/`).
- <Project-specific do's and don'ts.>

## Working agreement
- Small, verified steps; run tests before declaring done.
- Don't add dependencies without flagging them. Don't commit/push unless asked.
- Surface any destructive or irreversible step before doing it.

## Review personas
For structured reviews, adopt one of the role specs in `.windsurf/workflows/` (architecture, developer, quality, security, project-manager, business-analyst) — each runs as `/<role>-reviewer`. The `/multi-agent-review` workflow runs all six together and writes findings under `review/`.
