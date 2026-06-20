# CLAUDE.md

> Template project context for Claude Code. Replace the placeholders, delete what doesn't apply, keep it tight — this file is loaded into context every session.

## What this project is
<One or two sentences: what it does and who it's for.>

## Stack
- Language(s): <…>
- Framework(s): <…>
- Datastore: <…>
- Package manager: <…>

## Commands
- Install: `<…>`
- Run (dev): `<…>`
- Test: `<…>`
- Lint / typecheck: `<…>`
- Build: `<…>`

## Conventions
- Follow existing patterns in the file you're editing.
- Engineering baselines: coding, testing, security, and API standards (see your team's standards or `library/shared/standards/`).
- <Project-specific rules: naming, folder layout, "always/never" do's.>

## Architecture notes
- <Key modules and how they fit together.>
- <Non-obvious decisions worth knowing before changing things.>

## Guardrails
- Don't add dependencies without flagging them.
- Don't commit/push unless asked.
- Leave the tree green: build + tests pass before you call something done.
