# Codex CLI kit

Drop-in configuration for [OpenAI Codex CLI](https://github.com/openai/codex). Copy these into your repo (and `config.toml` into `~/.codex/`).

## What's here

```
AGENTS.md      # project context / instructions (the memory file Codex reads)
config.toml    # ~/.codex/config.toml template — model, approval policy, MCP servers
prompts/       # custom prompt commands (also usable as ~/.codex/prompts/)
```

## Use it

1. Copy `AGENTS.md` into your project root and fill in the placeholders. Codex also reads `~/.codex/AGENTS.md` for global instructions.
2. Merge `config.toml` into `~/.codex/config.toml`.
3. Drop the `prompts/*.md` into `~/.codex/prompts/` to invoke them as `/feature-build`, `/migration`, etc.

## Source

Renders [`../../shared/`](../../shared/): prompts come from [`shared/prompts/`](../../shared/prompts/); the review personas Codex invokes live in [`shared/agents/`](../../shared/agents/). Edit shared first.
