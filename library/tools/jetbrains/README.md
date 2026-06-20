# JetBrains AI Assistant kit

Drop-in configuration for [JetBrains AI Assistant](https://www.jetbrains.com/ai/) (IntelliJ IDEA, PyCharm, WebStorm, Rider, GoLand, and other JetBrains IDEs). Copy the `.aiassistant/` folder into the root of your repo.

JetBrains AI Assistant reads project rules from `.aiassistant/rules/`. Each rule is a plain Markdown file — **there is no `applyTo` or `description` frontmatter**. The rule's *type* and *file patterns* are configured **per file in the IDE**, not in the file itself: open **Settings | Tools | AI Assistant | Rules**, add (or select) the rule file, and choose a type:

- **Always** — applied to every chat session. Use for the engineering baseline (`foundation.md`).
- **By file patterns** — applied when a file in the chat matches the glob you enter (e.g. `*.go, *.py, src/**`). Use for the scoped rules (`backend.md`, `frontend.md`, `testing.md`).
- **Manually** — applied only when you invoke it in chat with `@rule:<name>` / `#rule:<name>` or the **Add attachment** action. Use for the review personas (`*-reviewer.md`).
- **By model decision** — applied when the model judges the rule relevant (requires an instruction).

Each rule file in this kit starts with an HTML comment that states which type (and, where relevant, which patterns) to set when you register it.

## What's here

```
.aiassistant/
└── rules/                # project rules (.md) — engineering baselines + review personas
    ├── foundation.md     # core engineering baseline — register as Always
    ├── backend.md        # server-side: coding, security, API — register By file patterns
    ├── frontend.md       # UI: coding, accessibility — register By file patterns
    ├── testing.md        # testing conventions — register By file patterns
    │
    │                     # 6 read-only review personas — register Manually, invoke @rule:<name>:
    ├── architecture-reviewer.md      # senior architect — boundaries, coupling, scalability
    ├── developer-reviewer.md         # senior developer — readability, complexity, ergonomics
    ├── quality-reviewer.md           # quality engineer — test posture, coverage, CI gates
    ├── security-reviewer.md          # appsec engineer — auth, injection, secrets, OWASP
    ├── project-manager-reviewer.md   # technical PM — delivery risk, release readiness
    └── business-analyst-reviewer.md  # business analyst — capabilities, workflows, rules
```

## Review personas

The six `*-reviewer.md` rules are **read-only review personas**, not coding baselines. Each one frames a single expert lens (architecture, development, quality, security, project management, business analysis), lists its focus areas, and pins a fixed output format. Their operating rules forbid editing, creating, deleting, reformatting, or committing files — they only inspect and report.

Register each as a **Manually** rule so it never fires on its own. To run one, open AI Assistant chat and invoke it with `@rule:security-reviewer` (or attach it via **Add attachment**) and ask for the review; it will produce the structured report. To run a full multi-perspective pass, invoke each persona in turn.

## Use it

1. Copy `.aiassistant/` into your project root.
2. Open **Settings | Tools | AI Assistant | Rules**. For each rule file, set its type per the HTML comment at the top of the file:
   - `foundation.md` → **Always**
   - `backend.md` / `frontend.md` / `testing.md` → **By file patterns** (adjust the patterns to match your repo's layout)
   - the six `*-reviewer.md` files → **Manually**
3. Trim the rules you don't need.
4. Generate, chat, or review — the Always and By-file-patterns rules steer responses automatically; invoke the personas on demand with `@rule:<name>`.

## Source

These files render the tool-neutral content in [`../../shared/`](../../shared/) using JetBrains AI Assistant's native `.aiassistant/rules/` convention. Improve content there first, then update these wrappers. (The maintainer link above is for editing the kit; the copied `.aiassistant/` folder is self-contained and needs no reference back to `shared/`.)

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
</content>
</invoke>
