# Augment Code kit

Drop-in configuration for [Augment Code](https://www.augmentcode.com). Copy the `.augment/` folder into the root of your repo.

## What's here

```
.augment/
├── rules/             # Augment Rules (.md) — engineering baselines with frontmatter
│   ├── foundation.md  #   type: always_apply — applied to every request
│   ├── backend.md     #   type: agent_requested — attached when working on server-side code
│   ├── frontend.md    #   type: agent_requested — attached when working on UI code
│   └── testing.md     #   type: agent_requested — attached when working on tests
└── commands/          # custom commands (.md) — task prompts + review personas
    ├── feature-build.md
    ├── migration.md
    ├── debug.md
    ├── write-tests.md
    ├── document.md
    ├── review.md
    ├── multi-agent-review.md         # drives all 6 review personas
    ├── architecture-reviewer.md      # the 6 review personas
    ├── developer-reviewer.md
    ├── quality-reviewer.md
    ├── security-reviewer.md
    ├── project-manager-reviewer.md
    └── business-analyst-reviewer.md
```

## Use it

1. Copy `.augment/` into your project root.
2. Trim the rules and commands you don't need.
3. In Augment: `foundation.md` is always applied (`type: always_apply`); `backend`, `frontend`, and `testing` rules attach automatically when their `description` matches the work at hand (`type: agent_requested`). Task commands run as `/feature-build`, `/migration`, `/debug`, `/write-tests`, `/document`, and `/review`. `/multi-agent-review` drives all six review perspectives in one pass; the 6 read-only review personas also run individually as `/architecture-reviewer`, `/developer-reviewer`, `/quality-reviewer`, `/security-reviewer`, `/project-manager-reviewer`, and `/business-analyst-reviewer`.

## Source

These files render the tool-neutral content in [`../../shared/`](../../shared/). Improve content there first, then update these wrappers.

| File here | Source |
|---|---|
| `.augment/rules/*.md` | [`shared/standards/`](../../shared/standards/) + Augment frontmatter |
| `.augment/commands/feature-build.md` | [`shared/prompts/feature-build.md`](../../shared/prompts/feature-build.md) |
| `.augment/commands/migration.md` | [`shared/prompts/migration.md`](../../shared/prompts/migration.md) |
| `.augment/commands/debug.md` | [`shared/prompts/debug.md`](../../shared/prompts/debug.md) |
| `.augment/commands/write-tests.md` | [`shared/prompts/write-tests.md`](../../shared/prompts/write-tests.md) |
| `.augment/commands/document.md` | [`shared/prompts/document.md`](../../shared/prompts/document.md) |
| `.augment/commands/review.md` | [`shared/prompts/code-review.md`](../../shared/prompts/code-review.md) |
| `.augment/commands/multi-agent-review.md` | [`shared/prompts/multi-agent-review.md`](../../shared/prompts/multi-agent-review.md) |
| `.augment/commands/*-reviewer.md` | [`shared/agents/`](../../shared/agents/) (the 6 review personas) |
