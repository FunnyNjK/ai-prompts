# Continue kit

Drop-in configuration for [Continue](https://continue.dev). Copy the `.continue/` folder into your repo root.

## What's here

```
.continue/
└── rules/            # Rules (.md) — engineering baselines, scoped by globs
    ├── foundation.md # always applied
    ├── backend.md    # APIs, services, data access
    ├── frontend.md   # components, state, accessibility
    └── testing.md    # test conventions
```

## Use it

1. Copy `.continue/` into your project root. Continue auto-loads rules from `.continue/rules/`.
2. `foundation.md` is always applied; `backend`, `frontend`, and `testing` attach automatically by file glob.
3. Trim the rules you don't need.

## Source

Renders [`../../shared/`](../../shared/): rule bodies come from [`shared/standards/`](../../shared/standards/) wrapped in Continue frontmatter — `foundation` from coding, `backend` from coding/security/api, `frontend` from coding/accessibility, `testing` from testing-standards. Edit shared first.
