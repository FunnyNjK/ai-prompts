# Claude Code kit

Drop-in configuration for [Claude Code](https://claude.com/claude-code). Copy the contents of this folder into the root of your repo.

## What's here

```
CLAUDE.md              # project context / memory (loaded every session)
.claude/
├── agents/            # subagents — the 6 shared review personas
├── commands/          # slash commands — the shared task prompts
├── skills/            # skills — e.g. onboard-to-repo (understand an unfamiliar repo)
└── settings.json      # permissions + project settings
.mcp.json              # MCP server template (rename/trim as needed)
```

## Use it

1. Copy `CLAUDE.md`, `.claude/`, and (optionally) `.mcp.json` into your project root.
2. Edit `CLAUDE.md` — replace the placeholders with your project's real details.
3. Trim the agents/commands/skills you don't need.
4. In Claude Code: subagents appear automatically; slash commands are `/feature-build`, `/migration`, `/code-review`, `/multi-agent-review`, `/debug`, `/write-tests`, `/document`. The `onboard-to-repo` skill activates when you ask Claude to get up to speed on an unfamiliar repo.

## Source

These files render the tool-neutral content in [`../../shared/`](../../shared/). Improve content there first, then update these wrappers.

| File here | Source |
|---|---|
| `.claude/agents/*.md` | [`shared/agents/`](../../shared/agents/) + Claude frontmatter |
| `.claude/commands/*.md` | [`shared/prompts/`](../../shared/prompts/) |
| `CLAUDE.md` references | [`shared/standards/`](../../shared/standards/) |
