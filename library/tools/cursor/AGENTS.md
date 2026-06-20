# AGENTS.md

> Project instructions for Cursor (and any AGENTS.md-aware tool). Replace placeholders; keep it concise.

## What this project is
<One or two sentences.>

## Stack & commands
- Stack: <language / framework / datastore>
- Install: `<…>` · Run: `<…>` · Test: `<…>` · Lint/typecheck: `<…>` · Build: `<…>`

## Conventions
- Match existing patterns in the file you're editing.
- Engineering baselines: coding, testing, security, API (see `.cursor/rules/`).
- <Project-specific do's and don'ts.>

## Working agreement
- Small, verified steps; run tests before declaring done.
- Don't add dependencies without flagging them. Don't commit/push unless asked.
- Surface any destructive or irreversible step before doing it.

## Review personas
For structured reviews, run one of the shipped reviewer commands in `.cursor/commands/`: `/architecture-reviewer`, `/developer-reviewer`, `/quality-reviewer`, `/security-reviewer`, `/project-manager-reviewer`, `/business-analyst-reviewer`. The `/multi-agent-review` command runs them together.
