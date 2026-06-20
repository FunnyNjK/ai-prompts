---
description: After editing shared/ content, update every affected tool rendering
argument-hint: "[optional: which shared file changed]"
---

A `shared/` file changed: $ARGUMENTS

Propagate the change to its native renderings so the library stays in sync (this is the core maintenance rule — see [CLAUDE.md](../../CLAUDE.md)).

1. Identify what changed under `library/shared/` (agent persona, prompt, or standard).
2. Find every tool rendering of it:
   - `shared/agents/<role>.md` → `tools/claude/.claude/agents/<role>.md`, `tools/github-copilot/.github/chatmodes/<role>.chatmode.md`, and any AGENTS.md "review personas" references.
   - `shared/prompts/<task>.md` → `tools/claude/.claude/commands/`, `tools/codex/prompts/`, `tools/gemini/.gemini/commands/*.toml`, `tools/github-copilot/.github/prompts/*.prompt.md`, `tools/cursor/.cursor/commands/`, `tools/windsurf/.windsurf/workflows/`, `tools/augment/.augment/commands/`.
   - `shared/standards/<topic>.md` → the rules sets (`foundation`/`backend`/`frontend`/`testing`) and instruction files across the rules-based tools.
3. Update each rendering, preserving that tool's NATIVE format (frontmatter, file extension, `{{args}}`/`$1`/`$ARGUMENTS` placeholder style). Keep each drop-in self-contained.
4. Report which files you updated and any that intentionally diverge.
