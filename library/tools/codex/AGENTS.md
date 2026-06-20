# AGENTS.md

> Project instructions for Codex CLI (and any AGENTS.md-aware tool). Replace placeholders; keep it concise.

## What this project is
<One or two sentences.>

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
For structured reviews, invoke one of the persona prompts in `prompts/`: `/architecture-reviewer`, `/developer-reviewer`, `/quality-reviewer`, `/security-reviewer`, `/project-manager-reviewer`, `/business-analyst-reviewer`. Each is a read-only review role (it reports findings and does not modify files). The `/multi-agent-review` prompt runs them together. Source specs live in `library/shared/agents/`.
