# Augment Code kit

Drop-in configuration for [Augment Code](https://www.augmentcode.com). Copy the `.augment/` folder into the root of your repo.

## What's here

```
.augment/
├── rules/             # Augment Rules (.md) — engineering baselines with frontmatter
│   ├── foundation.md  #   type: always — applied to every request
│   ├── backend.md     #   type: auto — attached when working on server-side code
│   ├── frontend.md    #   type: auto — attached when working on UI code
│   └── testing.md     #   type: auto — attached when working on tests
└── commands/          # custom commands (.md) — the shared task prompts
    ├── feature-build.md
    ├── migration.md
    └── review.md
```

## Use it

1. Copy `.augment/` into your project root.
2. Trim the rules and commands you don't need.
3. In Augment: `foundation.md` is always applied; `backend`, `frontend`, and `testing` rules attach automatically when their `description` matches the work at hand (`type: auto`). Commands run as `/feature-build`, `/migration`, and `/review`.

## Source

These files render the tool-neutral content in [`../../shared/`](../../shared/). Improve content there first, then update these wrappers.

| File here | Source |
|---|---|
| `.augment/rules/*.md` | [`shared/standards/`](../../shared/standards/) + Augment frontmatter |
| `.augment/commands/feature-build.md` | [`shared/prompts/feature-build.md`](../../shared/prompts/feature-build.md) |
| `.augment/commands/migration.md` | [`shared/prompts/migration.md`](../../shared/prompts/migration.md) |
| `.augment/commands/review.md` | [`shared/prompts/code-review.md`](../../shared/prompts/code-review.md) |
