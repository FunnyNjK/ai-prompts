# Gemini CLI kit

Drop-in configuration for [Gemini CLI](https://github.com/google-gemini/gemini-cli). Copy these into the root of your repo.

## What's here

```
GEMINI.md              # project context / memory (Gemini reads GEMINI.md hierarchically)
.gemini/
├── settings.json      # project settings — context file name + MCP servers
└── commands/          # custom slash commands (TOML) — the shared task prompts
    └── review/        # namespaced review personas → /review:<persona>
```

## Use it

1. Copy `GEMINI.md` into your project root and fill in the placeholders. Gemini CLI loads `GEMINI.md` hierarchically — global (`~/.gemini/GEMINI.md`), then up the directory tree to the repo, then closer to the working dir — and concatenates them as context.
2. Copy the `.gemini/` folder into your project root. Edit `settings.json` to keep the MCP servers you want (delete the rest).
3. Custom commands live in `.gemini/commands/*.toml` and are invoked as `/feature-build`, `/migration`, `/code-review`, `/multi-agent-review`, `/debug`, `/write-tests`, `/document`. Anything you type after the command name fills `{{args}}` in the prompt.
4. The six read-only review personas live in `.gemini/commands/review/` and are namespaced via the subdirectory — invoke them as `/review:architecture-reviewer`, `/review:developer-reviewer`, `/review:quality-reviewer`, `/review:security-reviewer`, `/review:project-manager-reviewer`, `/review:business-analyst-reviewer`. Each reports findings without modifying files; anything you type after the command name fills `{{args}}`.

## Source

These files render the tool-neutral content in [`../../shared/`](../../shared/). Improve content there first, then update these wrappers.

| File here | Source |
|---|---|
| `.gemini/commands/*.toml` | [`shared/prompts/`](../../shared/prompts/) |
| `.gemini/commands/review/*.toml` | [`shared/agents/`](../../shared/agents/) |
| `GEMINI.md` "Review personas" pointer | [`shared/agents/`](../../shared/agents/) |
| `GEMINI.md` conventions | [`shared/standards/`](../../shared/standards/) |
