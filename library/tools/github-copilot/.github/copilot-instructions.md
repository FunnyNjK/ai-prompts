# Copilot instructions

> Repo-wide context for GitHub Copilot. Replace the placeholders, delete what doesn't apply, keep it tight — this file is loaded into every Copilot chat in this repo.

## What this project is

<One or two sentences: what it does and who it's for.>

## Stack & commands

- Language(s): <…>
- Framework(s): <…>
- Datastore: <…>
- Package manager: <…>
- Install: `<…>`
- Run (dev): `<…>`
- Test: `<…>`
- Lint / typecheck: `<…>`
- Build: `<…>`

## Conventions

- Follow existing patterns in the file you're editing — match its naming, structure, and idioms.
- Engineering baselines: coding, testing, security, and API standards. Path-scoped rules live in `.github/instructions/`.
- Handle errors explicitly; no silent catches. No dead or commented-out code.
- Comments explain *why*, not *what*. Format with the project's formatter, not by hand.
- <Project-specific rules: naming, folder layout, "always/never" do's.>

## Working agreement

- Don't add dependencies without flagging them first.
- Don't commit or push unless asked.
- Keep diffs focused — unrelated cleanup goes in its own change.
- Leave the tree green: build, tests, lint, and typecheck pass before calling something done.
