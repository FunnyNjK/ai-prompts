# Cursor kit

Drop-in configuration for [Cursor](https://cursor.com). Copy the contents of this folder into the root of your repo.

## What's here

```
AGENTS.md              # project context / memory (Cursor reads AGENTS.md)
.cursor/
├── rules/             # Project Rules (.mdc) — engineering baselines, scoped by globs
├── commands/          # custom commands (.md) — the shared task prompts
└── mcp.json           # MCP server template (rename/trim as needed)
```

## Use it

1. Copy `AGENTS.md` and `.cursor/` into your project root.
2. Edit `AGENTS.md` — replace the placeholders with your project's real details.
3. Trim the rules/commands you don't need.
4. In Cursor: `foundation.mdc` is always applied; `backend`/`frontend`/`testing` rules attach automatically by file glob. Task commands run as `/feature-build`, `/migration`, `/code-review`, `/multi-agent-review`. The 6 review personas also run as commands: `/architecture-reviewer`, `/developer-reviewer`, `/quality-reviewer`, `/security-reviewer`, `/project-manager-reviewer`, `/business-analyst-reviewer` (read-only — they report findings without modifying files).

## Source

These files render the tool-neutral content in [`../../shared/`](../../shared/). Improve content there first, then update these wrappers.

| File here | Source |
|---|---|
| `.cursor/rules/*.mdc` | [`shared/standards/`](../../shared/standards/) + Cursor frontmatter |
| `.cursor/commands/{feature-build,migration,code-review,multi-agent-review}.md` | [`shared/prompts/`](../../shared/prompts/) |
| `.cursor/commands/{architecture,developer,quality,security,project-manager,business-analyst}-reviewer.md` | [`shared/agents/`](../../shared/agents/) |
| `AGENTS.md` references | [`shared/standards/`](../../shared/standards/) + [`shared/agents/`](../../shared/agents/) |
