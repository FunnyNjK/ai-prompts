---
name: onboard-to-repo
description: Systematically understand an unfamiliar repository — read the README and build files, map the structure, identify entry points and the build/test/run commands, then summarize. Use when dropped into a new or unknown codebase, asked to "get up to speed", "explain this repo", "where do I start", or before making a first change somewhere you haven't worked.
---

# Onboard to a repository

Goal: go from zero knowledge to a working mental model of an unfamiliar repo, so the next change lands in the right place with the right commands. Read before you conclude — every claim should be backed by a file you actually opened.

## Process

### 1. Read the front door
- Read the root `README.md` (and any `CONTRIBUTING.md`, `ARCHITECTURE.md`, `docs/`). Note the stated purpose, audience, and any quick-start.
- Read the AI/agent context file if present (`CLAUDE.md`, `AGENTS.md`, `.cursor/rules/`, `.github/copilot-instructions.md`) — it often states conventions and commands directly.
- If docs and code disagree, trust the code; flag the drift.

### 2. Identify the stack and commands
Open the build/dependency manifest(s) and read the scripts/targets, don't guess them:
- Node: `package.json` (`scripts`, deps), lockfile, `tsconfig.json`
- Python: `pyproject.toml` / `setup.py` / `requirements.txt`, `tox.ini`
- Rust: `Cargo.toml` · Go: `go.mod` · Java/Kotlin: `pom.xml` / `build.gradle`
- .NET: `*.csproj` / `*.sln` · Ruby: `Gemfile` · containers: `Dockerfile`, `docker-compose.yml`, `Makefile`
Extract the real **install / run / test / lint / build** commands from these files.

### 3. Map the structure
- List the top-level directories and infer each one's role (source, tests, config, infra, docs, scripts).
- Don't read everything — sample representative files in the main source dir to confirm the layout and naming conventions.
- Note where tests live and how they mirror the source tree.

### 4. Find entry points and flow
- Locate where execution starts: `main`, server bootstrap, CLI entry, framework app object, `index.*`, or the binary/script declared in the manifest.
- Trace one primary path from entry point inward (e.g. request → route → handler → service → datastore) to see how the layers connect.
- Identify external dependencies: databases, queues, third-party APIs, env vars / config files.

### 5. Check the workflow signals
- CI config (`.github/workflows/`, `.gitlab-ci.yml`, etc.) — it shows the *authoritative* build/test/lint commands and supported versions.
- Recent git history (`git log --oneline -20`) — what's active, who owns what areas.
- Existing tests — they document expected behavior better than prose.

## Output: the summary

Report concisely:

```
# Repo: <name>
**Purpose:** <one or two sentences>
**Stack:** <languages, frameworks, datastore, package manager>

## Commands
- Install: `<…>`
- Run (dev): `<…>`
- Test: `<…>`
- Lint / typecheck: `<…>`
- Build: `<…>`

## Layout
- `<dir>/` — <role>
- … (top-level only)

## Entry points
- <file:symbol> — <what starts here>

## How it fits together
<2–4 sentences on the main flow and key modules>

## To make a change here
- Where new code of type X usually goes
- Conventions to follow (naming, tests, formatting)
- Open questions / things to confirm with a maintainer
```

Keep it grounded: cite the file each fact came from. If you couldn't determine something (e.g. no test command found), say so explicitly rather than inventing it.
