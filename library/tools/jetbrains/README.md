# JetBrains AI Assistant kit

Drop-in configuration for [JetBrains AI Assistant](https://www.jetbrains.com/ai/) (IntelliJ IDEA, PyCharm, WebStorm, Rider, GoLand, and other JetBrains IDEs). Copy the `.aiassistant/` folder into the root of your repo.

JetBrains AI Assistant reads project rules from `.aiassistant/rules/`. Each rule is a Markdown file with YAML frontmatter; rules apply automatically by file glob (`applyTo`) and steer code generation, chat, and inline completions.

## What's here

```
.aiassistant/
└── rules/                # project rules (.md) — engineering baselines + review personas
    ├── foundation.md     # core engineering baseline — applies everywhere (**/*)
    ├── backend.md        # server-side: coding, security, API
    ├── frontend.md       # UI: coding, accessibility
    ├── testing.md        # testing conventions
    │
    │                     # 6 read-only review personas (invoke manually in chat):
    ├── architecture-reviewer.md      # senior architect — boundaries, coupling, scalability
    ├── developer-reviewer.md         # senior developer — readability, complexity, ergonomics
    ├── quality-reviewer.md           # quality engineer — test posture, coverage, CI gates
    ├── security-reviewer.md          # appsec engineer — auth, injection, secrets, OWASP
    ├── project-manager-reviewer.md   # technical PM — delivery risk, release readiness
    └── business-analyst-reviewer.md  # business analyst — capabilities, workflows, rules
```

## Review personas

The six `*-reviewer.md` rules are **read-only review personas**, not coding baselines. Each one frames a single expert lens (architecture, development, quality, security, project management, business analysis), lists its focus areas, and pins a fixed output format. Their operating rules forbid editing, creating, deleting, reformatting, or committing files — they only inspect and report.

Because every rule declares `applyTo: "**/*"`, JetBrains AI Assistant may surface them broadly. Use them **on demand**: open AI Assistant chat, reference the relevant persona (e.g. "act as the security reviewer rule and review this module"), and it will produce the structured review. To run a full multi-perspective pass, invoke each persona in turn. If you only want the personas to apply when explicitly asked, narrow their `applyTo` globs or trim the ones you don't need.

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
| `.aiassistant/rules/architecture-reviewer.md` | [`shared/agents/architecture-reviewer.md`](../../shared/agents/architecture-reviewer.md) |
| `.aiassistant/rules/developer-reviewer.md` | [`shared/agents/developer-reviewer.md`](../../shared/agents/developer-reviewer.md) |
| `.aiassistant/rules/quality-reviewer.md` | [`shared/agents/quality-reviewer.md`](../../shared/agents/quality-reviewer.md) |
| `.aiassistant/rules/security-reviewer.md` | [`shared/agents/security-reviewer.md`](../../shared/agents/security-reviewer.md) |
| `.aiassistant/rules/project-manager-reviewer.md` | [`shared/agents/project-manager-reviewer.md`](../../shared/agents/project-manager-reviewer.md) |
| `.aiassistant/rules/business-analyst-reviewer.md` | [`shared/agents/business-analyst-reviewer.md`](../../shared/agents/business-analyst-reviewer.md) |
