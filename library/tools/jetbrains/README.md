# JetBrains AI Assistant kit

Drop-in configuration for [JetBrains AI Assistant](https://www.jetbrains.com/ai/) (IntelliJ IDEA, PyCharm, WebStorm, Rider, GoLand, and other JetBrains IDEs). Copy the `.aiassistant/` folder into the root of your repo.

JetBrains AI Assistant reads project rules from `.aiassistant/rules/`. Each rule is a Markdown file with YAML frontmatter; rules apply automatically by file glob (`applyTo`) and steer code generation, chat, and inline completions.

## What's here

```
.aiassistant/
└── rules/                # project rules (.md) — engineering baselines, scoped by globs
    ├── foundation.md     # core engineering baseline — applies everywhere (**/*)
    ├── backend.md        # server-side: coding, security, API
    ├── frontend.md       # UI: coding, accessibility
    └── testing.md        # testing conventions
```

## Use it

1. Copy `.aiassistant/` into your project root.
2. Adjust the `applyTo` globs in `rules/*.md` to match your repo's layout.
3. Trim the rules you don't need.
4. In a JetBrains IDE with AI Assistant enabled, the rules apply automatically: `foundation.md` matches every file, and `backend`/`frontend`/`testing` attach by file glob.

## Source

These files render the tool-neutral content in [`../../shared/`](../../shared/) using JetBrains AI Assistant's native `.aiassistant/rules/` convention. Improve content there first, then update these wrappers.

| File here | Source |
|---|---|
| `.aiassistant/rules/foundation.md` | [`shared/standards/coding-standards.md`](../../shared/standards/coding-standards.md) |
| `.aiassistant/rules/backend.md` | [`shared/standards/`](../../shared/standards/) — coding, security, api |
| `.aiassistant/rules/frontend.md` | [`shared/standards/`](../../shared/standards/) — coding, accessibility |
| `.aiassistant/rules/testing.md` | [`shared/standards/testing-standards.md`](../../shared/standards/testing-standards.md) |
