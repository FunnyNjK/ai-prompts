# Continue kit

Drop-in configuration for [Continue](https://continue.dev). Copy the `.continue/` folder into your repo root.

## What's here

```
.continue/
└── rules/            # Rules (.md) — engineering baselines, scoped by globs
    ├── foundation.md # always applied
    ├── backend.md    # APIs, services, data access
    ├── frontend.md   # components, state, accessibility
    ├── testing.md    # test conventions
    └── *-reviewer.md # 6 opt-in review personas (see below)
```

## Review personas

Six read-only review personas ship as opt-in rules (`alwaysApply: false`) — attach one when you want that review lens:

- `architecture-reviewer.md` — system architecture, module boundaries, coupling, scalability
- `developer-reviewer.md` — readability, maintainability, duplication, error handling, idioms
- `quality-reviewer.md` — test structure, coverage risks, flaky tests, CI quality gates
- `security-reviewer.md` — auth, injection, secrets, supply chain, OWASP-style risks
- `project-manager-reviewer.md` — delivery risk, release readiness, documentation gaps, dependencies
- `business-analyst-reviewer.md` — business capabilities, workflows, embedded rules, requirement gaps

Each is a read-only persona that does not modify files — attach it manually when you want that review, then ask for the review.

## Use it

1. Copy `.continue/` into your project root. Continue auto-loads rules from `.continue/rules/`.
2. `foundation.md` is always applied; `backend`, `frontend`, and `testing` attach automatically by file glob.
3. Trim the rules you don't need.

## Source

Renders [`../../shared/`](../../shared/): rule bodies come from [`shared/standards/`](../../shared/standards/) wrapped in Continue frontmatter — `foundation` from coding, `backend` from coding/security/api, `frontend` from coding/accessibility, `testing` from testing-standards. The `*-reviewer.md` rules render the 6 personas in [`shared/agents/`](../../shared/agents/). Edit shared first.
