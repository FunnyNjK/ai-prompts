# CLAUDE.md

Guidance for Claude Code when working in this repository. Read this first every session.

## What this repo is

`ai-prompts` is a **drop-in library of AI coding-CLI configuration** plus **app templates**. A developer grabs the folder for their AI tool (or an app template), copies it into their own repo, and it works. This is a **content library, not an application** — nothing to build, run, or test.

## Structure

```
library/
├── tools/          # one folder per AI CLI, in that tool's NATIVE file layout (drop-in ready)
│   ├── claude/ codex/ gemini/ github-copilot/ cursor/   # the 5 primary tools
│   └── windsurf/ augment/ continue/ jetbrains/          # also maintained
├── shared/         # SINGLE SOURCE OF TRUTH — tool-neutral personas, prompts, standards
│   ├── agents/     # 6 review personas (architecture, developer, quality, security, PM, business-analyst)
│   ├── prompts/    # feature-build, migration, code-review, multi-agent-review, debug, write-tests, document
│   └── standards/  # coding, testing, api, security, ci-cd, observability, documentation, error-handling, git-workflow, performance
├── app-templates/  # real starters by app type → technology (web-app, api-service, cli, mobile, desktop)
├── overlays/       # UI component-library packs (bootstrap, material-ui, shadcn-ui, syncfusion, tailwind-css, telerik)
└── doc-templates/  # reusable project docs (ADR, runbook, threat model, release checklist, …)
```

Start at [library/README.md](library/README.md); the source-of-truth model is in [library/shared/README.md](library/shared/README.md).

## The core rule: edit `shared/` first

`shared/` holds the canonical, tool-neutral content. Each file under `tools/` is a **native rendering** of it (a persona wrapped in Claude frontmatter, a prompt rendered as a Gemini `.toml` command, etc.). **When you change content, edit the `shared/` file first, then propagate to the affected tool renderings.** This is the discipline that keeps the library from collapsing back into the duplicated mess it came from.

| shared | renders into |
|---|---|
| `shared/agents/<role>.md` | `tools/claude/.claude/agents/`, `tools/github-copilot/.github/chatmodes/`, AGENTS.md sections |
| `shared/prompts/<task>.md` | `tools/claude/.claude/commands/`, `tools/codex/prompts/`, `tools/gemini/.gemini/commands/`, `tools/github-copilot/.github/prompts/`, `tools/cursor/.cursor/commands/`, windsurf workflows |
| `shared/standards/<topic>.md` | referenced by context files and the rules sets (backend/frontend/testing) in each tool |

## Native conventions — never rename these

Each tool reads specific filenames; keep them exact:

| Tool | Files |
|---|---|
| claude | `CLAUDE.md`, `.claude/{agents,commands,skills}/*.md`, `.claude/settings.json`, `.mcp.json` |
| codex | `AGENTS.md`, `config.toml`, `prompts/*.md` |
| gemini | `GEMINI.md`, `.gemini/settings.json`, `.gemini/commands/*.toml` |
| github-copilot | `.github/copilot-instructions.md`, `.github/instructions/*.instructions.md`, `.github/prompts/*.prompt.md`, `.github/chatmodes/*.chatmode.md` |
| cursor | `AGENTS.md`, `.cursor/rules/*.mdc`, `.cursor/commands/*.md`, `.cursor/mcp.json` |
| windsurf | `AGENTS.md`, `.windsurf/rules/*.md`, `.windsurf/workflows/*.md` |
| augment | `.augment/rules/*.md`, `.augment/commands/*.md` |
| continue | `.continue/rules/*.md` |
| jetbrains | `.aiassistant/rules/*.md` |

## Common tasks

- **Add a new AI tool kit** → mirror an existing `tools/<tool>/` in the new tool's native layout; render the shared content. (`/add-tool`)
- **Add an app template** → follow `app-templates/<type>/<tech>/{README.md, AGENTS.md}`; keep `AGENTS.md` aligned with `shared/standards/`. (`/add-template`)
- **Improve a persona / prompt / standard** → edit `shared/` first, then update every tool rendering. (`/propagate`)
- **Fill out coverage** → the `app-templates/README.md` catalog lists which templates are built vs. planned.

## Conventions

- Self-contained drop-ins: a tool folder's files should work when copied alone into a repo (content inlined, not cross-referenced at runtime). The `shared/` link is for *maintainers*, not consumers.
- Keep content tight and practical; match the tone of the existing `tools/claude/` and `tools/codex/` kits (the references).
- Self-contained drop-ins: never put a runtime reference to a `library/` path inside a shipped file — it breaks when a user copies just their folder. (READMEs may use maintainer links.)
- Windows + PowerShell environment.

## Git state

Branch `main`. The `library/` tree is committed. The previous unstructured library was kept in `library/_archive/` during the rebuild and removed once its useful content (overlays, doc-templates) was mined — it remains recoverable from git history (commit `55faa4a`). Commit/push only when asked.
