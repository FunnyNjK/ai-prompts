# Windsurf kit

Drop-in configuration for [Windsurf](https://windsurf.com). Copy the contents of this folder into the root of your repo.

## What's here

```
AGENTS.md              # project context / memory (Windsurf reads AGENTS.md)
.windsurf/
├── rules/             # Rules (.md) — engineering baselines, with trigger frontmatter
└── workflows/         # Workflows (.md) — task prompts + the 6 review personas, run as /name
```

Task workflows run as `/feature-build`, `/migration`, `/code-review`, `/debug`,
`/write-tests`, `/document`, and `/multi-agent-review`. The `workflows/` folder
also holds the 6 read-only review personas as invokable workflows:
`/architecture-reviewer`, `/developer-reviewer`, `/quality-reviewer`,
`/security-reviewer`, `/project-manager-reviewer`, `/business-analyst-reviewer`.
`/multi-agent-review` runs all six together and writes findings under `review/`.

## Use it

1. Copy `AGENTS.md` and `.windsurf/` into your project root.
2. Edit `AGENTS.md` — replace the placeholders with your project's real details.
3. Trim the rules/workflows you don't need.
4. In Windsurf: `foundation.md` is always on; `backend`/`frontend`/`testing` rules attach by file glob. Task workflows run as `/feature-build`, `/migration`, `/code-review`, `/debug`, `/write-tests`, `/document`, and `/multi-agent-review`; the review personas run as `/architecture-reviewer`, `/developer-reviewer`, `/quality-reviewer`, `/security-reviewer`, `/project-manager-reviewer`, `/business-analyst-reviewer`.

## Source

These files render the tool-neutral content in [`../../shared/`](../../shared/). Improve content there first, then update these wrappers.

| File here | Source |
|---|---|
| `.windsurf/rules/*.md` | [`shared/standards/`](../../shared/standards/) + Windsurf frontmatter |
| `.windsurf/workflows/{feature-build,migration,code-review,debug,write-tests,document}.md` | [`shared/prompts/`](../../shared/prompts/) |
| `.windsurf/workflows/multi-agent-review.md` | [`shared/prompts/multi-agent-review.md`](../../shared/prompts/multi-agent-review.md) + [`shared/agents/`](../../shared/agents/) |
| `.windsurf/workflows/*-reviewer.md` | [`shared/agents/`](../../shared/agents/) |
| `AGENTS.md` references | [`shared/standards/`](../../shared/standards/) + [`shared/agents/`](../../shared/agents/) |
