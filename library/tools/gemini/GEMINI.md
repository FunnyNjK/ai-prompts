# GEMINI.md

> Project context for Gemini CLI. Gemini loads `GEMINI.md` hierarchically and concatenates it into context. Replace the placeholders; keep it concise.

## What this project is
<One or two sentences: what it does and who it's for.>

## Stack & commands
- Stack: <language / framework / datastore>
- Install: `<…>` · Run: `<…>` · Test: `<…>` · Lint/typecheck: `<…>` · Build: `<…>`

## Conventions
- Match existing patterns in the file you're editing.
- Engineering baselines: coding, testing, security, API (see `library/shared/standards/`).
- <Project-specific do's and don'ts.>

## Working agreement
- Small, verified steps; run tests before declaring done.
- Don't add dependencies without flagging them. Don't commit/push unless asked.
- Surface any destructive or irreversible step before doing it.

## Review personas
For structured reviews, invoke one of the namespaced review commands (rendered from the role specs in `library/shared/agents/`): `/review:architecture-reviewer`, `/review:developer-reviewer`, `/review:quality-reviewer`, `/review:security-reviewer`, `/review:project-manager-reviewer`, `/review:business-analyst-reviewer`. These are read-only personas that report findings without modifying files. The `/multi-agent-review` command runs them together.
