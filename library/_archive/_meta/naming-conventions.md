# Naming Conventions

Generated: 2026-06-19

## Goal
Turn the library from source-shaped storage into a canonical, AI-friendly catalog with stable names, stable folders, and preserved provenance.

## Canonical Path Pattern
`library/<category>/<target-ai>/<scope>/<filename>`

## Folder Rules
1. `category` is the content family, such as `agents`, `prompts`, `guidance`, `instructions`, `reference`, `playbooks`, `standards`, `templates`, `reviews`, or `overlays`.
2. `target-ai` is the AI or tool that naturally consumes the file, such as `github-copilot`, `continue`, `cursor`, `windsurf`, `claude-code`, or `augment`.
3. `scope` is the task or stack dimension, such as `python-fastapi`, `typescript-react`, `go-services`, or `shared`.
4. Source repository names are not part of the canonical folder path unless they are the target AI or a real scope boundary.

## File Rules
1. Keep filenames stable when the target AI expects a specific file name.
2. Use `AGENTS.md` for agent instructions.
3. Use `PROMPT-PACK.md` for reusable prompt bundles.
4. Use `.github/copilot-instructions.md` for GitHub Copilot guidance.
5. Use `starter.md` and `foundation.md` only when those names reflect the content structure.
6. Use lower-case hyphenated names for generic guidance and reference files unless a tool convention requires otherwise.

## Provenance Rules
1. Alias documents preserve the original source path after canonicalization.
2. Canonical files should be clean and source-neutral.
3. Source repository names can remain in alias text, frontmatter, or generated maps.

## Examples
1. `library/agents/augment/python-fastapi/AGENTS.md`
2. `library/guidance/github-copilot/python-fastapi/.github/copilot-instructions.md`
3. `library/prompts/continue/shared/PROMPT-PACK.md`
4. `library/reference/ai-starter/prompt-library.md`

## Operational Rule
Generate the canonical path proposal before renaming files. Only move files once the proposal is reviewed and the canonical owner for each content cluster is clear.