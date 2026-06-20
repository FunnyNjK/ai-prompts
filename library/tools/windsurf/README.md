# Windsurf kit

Drop-in configuration for [Windsurf](https://windsurf.com). Copy the contents of this folder into the root of your repo.

## What's here

```
AGENTS.md              # project context / memory (Windsurf reads AGENTS.md)
.windsurf/
├── rules/             # Rules (.md) — engineering baselines, with trigger frontmatter
└── workflows/         # Workflows (.md) — the shared task prompts, run as /name
```

## Use it

1. Copy `AGENTS.md` and `.windsurf/` into your project root.
2. Edit `AGENTS.md` — replace the placeholders with your project's real details.
3. Trim the rules/workflows you don't need.
4. In Windsurf: `foundation.md` is always on; `backend`/`frontend`/`testing` rules attach by file glob. Workflows run as `/feature-build`, `/migration`, `/code-review`.

## Source

These files render the tool-neutral content in [`../../shared/`](../../shared/). Improve content there first, then update these wrappers.

| File here | Source |
|---|---|
| `.windsurf/rules/*.md` | [`shared/standards/`](../../shared/standards/) + Windsurf frontmatter |
| `.windsurf/workflows/*.md` | [`shared/prompts/`](../../shared/prompts/) |
| `AGENTS.md` references | [`shared/standards/`](../../shared/standards/) + [`shared/agents/`](../../shared/agents/) |
