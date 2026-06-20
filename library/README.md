# AI Library

A deep, drop-in library of configuration for AI coding CLIs — and app templates wired up to use them. Grab what you need, copy it into your repo, and go.

## How it's organized

```
library/
├── tools/          # per-AI-CLI kits, in each tool's NATIVE file layout (drop-in ready)
├── shared/         # the single source of truth: tool-neutral personas, prompts, standards
├── app-templates/  # starter kits by app type → technology, each pre-wired with AI config
├── overlays/       # UI component-library packs that layer onto the web-app templates
└── doc-templates/  # reusable project documents (ADR, runbook, threat model, …)
```

### `tools/` — one folder per AI CLI

Each folder mirrors exactly what that CLI reads, so you can copy its contents straight into the root of your own repo:

| Tool | Key files |
|---|---|
| [claude](tools/claude/) | `CLAUDE.md`, `.claude/{agents,commands,skills}`, `.claude/settings.json`, `.mcp.json` |
| [codex](tools/codex/) | `AGENTS.md`, `config.toml`, `prompts/` |
| [gemini](tools/gemini/) | `GEMINI.md`, `.gemini/{settings.json,commands}` |
| [github-copilot](tools/github-copilot/) | `.github/copilot-instructions.md`, `.github/{instructions,prompts,chatmodes}` |
| [cursor](tools/cursor/) | `AGENTS.md`, `.cursor/{rules,commands,mcp.json}` |
| [windsurf](tools/windsurf/) | `.windsurf/rules/`, `AGENTS.md` |
| [augment](tools/augment/) | `.augment/{rules,commands}` |
| [continue](tools/continue/) | `.continue/rules/` |
| [jetbrains](tools/jetbrains/) | `.aiassistant/rules/` |

### `shared/` — the source of truth

Personas, prompts, and standards are written **once** here, tool-neutral. The per-tool files in `tools/` are native renderings of this content. **When you improve something, edit `shared/` first, then propagate to the tool kits.** This is the rule that keeps the library from drifting back into duplication.

- [`shared/agents/`](shared/agents/) — reviewer/role personas (architecture, developer, quality, security, PM, business analyst)
- [`shared/prompts/`](shared/prompts/) — reusable task prompts (feature-build, migration, code-review, multi-agent-review, debug, write-tests, document)
- [`shared/standards/`](shared/standards/) — engineering standards (coding, testing, api, security, ci-cd, observability, documentation, error-handling, git-workflow, performance)

### `app-templates/` — starters by app type → technology

Each template is a real droppable starter: recommended layout, stack-specific guidance, a tuned AI config file, real config (`.gitignore`, CI workflow, Dockerfile, lint/format), and a minimal example module + test.

- `web-app/` · `api-service/` · `cli/` · `mobile/` · `desktop/`

### `overlays/` — UI component-library packs

Tool-agnostic guidance for a UI library (component usage, theming, accessibility, styling boundaries) that layers onto a web-app template. Pick at most one per app.

- [bootstrap](overlays/bootstrap/) · [material-ui](overlays/material-ui/) · [shadcn-ui](overlays/shadcn-ui/) · [syncfusion](overlays/syncfusion/) · [tailwind-css](overlays/tailwind-css/) · [telerik](overlays/telerik/)

### `doc-templates/` — reusable project documents

Fill-in-the-blank engineering docs to drop into a project's `docs/`: [ADR](doc-templates/ADR.md), [RUNBOOK](doc-templates/RUNBOOK.md), [THREAT_MODEL](doc-templates/THREAT_MODEL.md), [RELEASE_CHECKLIST](doc-templates/RELEASE_CHECKLIST.md), [INCIDENT](doc-templates/INCIDENT.md), [SECURITY](doc-templates/SECURITY.md), [SIGNOFF](doc-templates/SIGNOFF.md), [TEST_PLAN](doc-templates/TEST_PLAN.md), [COST_ESTIMATE](doc-templates/COST_ESTIMATE.md), [PROJECT](doc-templates/PROJECT.md).

## Using a tool kit

1. Pick your AI CLI under `tools/<tool>/`.
2. Copy its files into the root of your project (they use the tool's native paths).
3. Replace the placeholder project details in the context file (`CLAUDE.md` / `AGENTS.md` / `GEMINI.md` / `copilot-instructions.md`).
4. Optionally layer in a matching `app-templates/<type>/<tech>/` starter.

## Maintaining the library

- Edit `shared/` first; treat `tools/` files as renderings of it.
- Keep each tool's filenames exactly as the CLI expects them — never rename `AGENTS.md`, `CLAUDE.md`, `GEMINI.md`, `.cursor/rules/*.mdc`, `.github/copilot-instructions.md`, `SKILL.md`, etc.
- Keep every shipped file self-contained: no runtime references to other `library/` paths (those break when a user copies just their folder).
