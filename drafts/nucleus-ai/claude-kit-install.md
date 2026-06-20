# Draft: install the Claude kit into nucleus-ai

**Status: DRAFT for review.** Nothing has been copied into `nucleus-ai`. This document is the plan + exact file map. The kit content itself already lives in the ai-prompts library and is reused as-is (only `settings.json` is tailored).

## Goal

Give nucleus-ai's own development the 6 read-only reviewer subagents, the `/multi-agent-review` command, and the task commands — **without** disturbing its existing 905-line `CLAUDE.md`.

## Where things live

**In this repo (ai-prompts) — already there, nothing new to create:**
- Source kit: [`library/tools/claude/.claude/`](../../library/tools/claude/.claude/) (agents, commands, skills)
- Tailored settings draft: [`settings.json`](settings.json) (this folder)

**In the nucleus-ai repo — these are the destinations (all NEW; nucleus has no `.claude/` today):**

| Copy FROM (ai-prompts) | Copy TO (nucleus-ai) | Notes |
|---|---|---|
| `library/tools/claude/.claude/agents/*.md` (6 files) | `nucleus-ai/.claude/agents/` | architecture / security / quality / developer / project-manager / business-analyst reviewers |
| `library/tools/claude/.claude/commands/*.md` (7 files) | `nucleus-ai/.claude/commands/` | feature-build, migration, code-review, multi-agent-review, debug, write-tests, document |
| `library/tools/claude/.claude/skills/onboard-to-repo/SKILL.md` | `nucleus-ai/.claude/skills/onboard-to-repo/SKILL.md` | |
| `drafts/nucleus-ai/settings.json` (this folder) | `nucleus-ai/.claude/settings.json` | tailored — see below |

## Do NOT copy

- ❌ **`library/tools/claude/CLAUDE.md`** — it's a placeholder for empty repos. nucleus-ai already has a real, detailed `CLAUDE.md`; copying would clobber it.
- ❌ **`library/tools/claude/.mcp.json`** — only add if nucleus-ai actually wires up MCP servers (it doesn't today).

## Notes / heads-up

- **`.agents/` ≠ `.claude/agents/`.** nucleus-ai has an empty top-level `.agents/` dir (an abandoned convention). The kit installs to `.claude/agents/` — a different, Claude-Code-native path. Leave `.agents/` alone (or delete it separately).
- **`settings.json` is tailored** for nucleus: read-only git + `npm run typecheck` / `npm test` so the agent isn't re-prompted for those. It does NOT auto-allow `electron-forge make`/`start` (heavier/long-running) — add those yourself if wanted. Review the allowlist before adopting.
- **Lower-value agents:** `business-analyst-reviewer` and `project-manager-reviewer` add little for a solo desktop app, but keep them so `/multi-agent-review` runs its full panel.
- **`/multi-agent-review` vs `codex-review/`:** the command writes its reports under `review/` (not `codex-review/`). Your existing `codex-review/` is partially stale (pre-v0.9.40); re-running the command regenerates the same finding set against current code — reconcile, don't trust the old files.

## Suggested apply step (after you approve)

From the nucleus-ai repo root (PowerShell), copying from the ai-prompts checkout:

```powershell
$src = "C:\Users\tommy\source\repos\ai-prompts\library\tools\claude\.claude"
$dst = ".\.claude"
New-Item -ItemType Directory -Force "$dst\agents","$dst\commands","$dst\skills" | Out-Null
Copy-Item "$src\agents\*"   "$dst\agents\"   -Force
Copy-Item "$src\commands\*" "$dst\commands\" -Force
Copy-Item "$src\skills\*"   "$dst\skills\"   -Recurse -Force
Copy-Item "C:\Users\tommy\source\repos\ai-prompts\drafts\nucleus-ai\settings.json" "$dst\settings.json" -Force
# NOTE: intentionally NOT copying CLAUDE.md or .mcp.json
```

(I can run this for you once you've reviewed — just say the word.)
