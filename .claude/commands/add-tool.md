---
description: Add a new AI CLI tool kit under library/tools/, in its native layout
argument-hint: "<tool-name>"
---

Add a drop-in kit for a new AI coding CLI: $ARGUMENTS

1. Confirm the tool's **native conventions** (its real file names/paths for context, agents, commands/prompts, rules, settings, MCP). Don't guess — verify against the tool's current docs.
2. Read [`library/shared/`](../../library/shared/) for content and [`library/tools/claude/`](../../library/tools/claude/) + [`library/tools/codex/`](../../library/tools/codex/) for tone/structure.
3. Create `library/tools/<tool-name>/` with, at minimum:
   - `README.md` — what's here, how to use (copy which files where), and a "Source" section noting it renders `shared/`.
   - The tool's **primary context/memory file** in its native format.
   - Native renderings of the shared prompts (feature-build, migration, code-review, multi-agent-review) and — if the tool supports agents/modes — the 6 shared review personas.
   - Settings / MCP template if the tool uses them.
4. Keep every file a self-contained drop-in. Keep filenames exactly as the tool expects.
5. Add the tool to the table in [`library/README.md`](../../library/README.md).
