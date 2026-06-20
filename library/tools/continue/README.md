# Continue kit

Drop-in configuration for [Continue](https://continue.dev). Copy the `.continue/` folder into your repo root.

## What's here

```
.continue/
├── rules/             # Rules (.md) — engineering baselines, scoped by globs
│   ├── foundation.md  # always applied
│   ├── backend.md     # APIs, services, data access
│   ├── frontend.md    # components, state, accessibility
│   ├── testing.md     # test conventions
│   └── *-reviewer.md  # 6 opt-in review personas (see below)
└── prompts/           # Invokable prompts (.md) — surfaced as slash commands
    ├── feature-build.md      # build a feature end to end
    ├── migration.md          # framework/API/data migration
    ├── code-review.md        # review a change for correctness/security/quality
    ├── multi-agent-review.md # full repo review across all 6 review lenses
    ├── debug.md              # diagnose to root cause, then fix + regression test
    ├── write-tests.md        # add behavior-focused tests
    └── document.md           # write/update accurate docs
```

## Prompts (slash commands)

Each file in `.continue/prompts/` has `invokable: true` frontmatter, so Continue surfaces it as a slash command in chat — type `/` and pick the prompt (e.g. `/Feature Build`, `/Code Review`). Each prompt is a self-contained task recipe:

- **Feature Build** — build a described feature end to end in small, verified steps.
- **Migration** — perform a framework/version bump, API change, data migration, or refactor sweep safely and incrementally.
- **Code Review** — read-only review of the current change for correctness, security, performance, and quality.
- **Multi-Agent Review** — comprehensive repository review across all six lenses (architecture, developer, quality, security, project/product manager, business analyst), writing reports under `review/`.
- **Debug** — diagnose a bug to root cause, fix the cause, and lock it with a regression test.
- **Write Tests** — add meaningful tests for behavior and contracts, not internals.
- **Document** — write or update documentation grounded in what the code actually does.

## Review personas

Six read-only review personas ship as opt-in rules (`alwaysApply: false`) — attach one when you want that review lens:

- `architecture-reviewer.md` — system architecture, module boundaries, coupling, scalability
- `developer-reviewer.md` — readability, maintainability, duplication, error handling, idioms
- `quality-reviewer.md` — test structure, coverage risks, flaky tests, CI quality gates
- `security-reviewer.md` — auth, injection, secrets, supply chain, OWASP-style risks
- `project-manager-reviewer.md` — delivery risk, release readiness, documentation gaps, dependencies
- `business-analyst-reviewer.md` — business capabilities, workflows, embedded rules, requirement gaps

Each is a read-only persona that does not modify files — attach it manually when you want that review, then ask for the review. For a single pass that runs all six at once, use the **Multi-Agent Review** prompt instead.

## Use it

1. Copy `.continue/` into your project root. Continue auto-loads rules from `.continue/rules/` and prompts from `.continue/prompts/`.
2. `foundation.md` is always applied; `backend`, `frontend`, and `testing` attach automatically by file glob.
3. Invoke a task prompt with `/` in chat; attach a review persona when you want that lens.
4. Trim the rules and prompts you don't need.

## Source

Renders [`../../shared/`](../../shared/). Rule bodies come from [`shared/standards/`](../../shared/standards/) wrapped in Continue frontmatter — `foundation` from coding, `backend` from coding/security/api, `frontend` from coding/accessibility, `testing` from testing-standards. The `*-reviewer.md` rules render the 6 personas in [`shared/agents/`](../../shared/agents/); the `prompts/*.md` render the task prompts in [`shared/prompts/`](../../shared/prompts/). The drop-in files inline their content so they stand alone — edit shared first, then re-propagate.
