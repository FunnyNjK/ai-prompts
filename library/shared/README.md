# shared/ — single source of truth

Tool-neutral content authored **once** here and rendered into each CLI's native format under [`../tools/`](../tools/).

## Contents

- [`agents/`](agents/) — role personas (architecture, developer, quality, security, PM, business analyst). Each is a clean role spec with no tool-specific frontmatter.
- [`prompts/`](prompts/) — reusable task prompts (feature-build, migration, code-review, multi-agent-review).
- [`standards/`](standards/) — engineering standards referenced by personas and prompts.

## The propagation rule

These files are the canonical text. The per-tool files in `tools/` are **native wrappers** of this content:

| shared | rendered into |
|---|---|
| `agents/<role>.md` | `tools/claude/.claude/agents/<role>.md` (+ frontmatter), `tools/github-copilot/.github/chatmodes/<role>.chatmode.md`, `AGENTS.md` sections, etc. |
| `prompts/<task>.md` | `tools/claude/.claude/commands/<task>.md`, `tools/codex/prompts/<task>.md`, `tools/github-copilot/.github/prompts/<task>.prompt.md`, etc. |
| `standards/<topic>.md` | referenced by context files and instruction rules in each tool kit |

**When you change content, edit the `shared/` file first, then update the tool renderings.** If you want this automated instead of manual, that's the "source + generator" model — a script can stamp the `tools/` files from `shared/`.

## Authoring conventions

- Keep personas tool-neutral: role, operating rules, focus areas, output format. No `tools:`, `globs:`, or `model:` frontmatter here — that belongs to the tool wrapper.
- Write prose that reads the same regardless of which CLI runs it.
- Reference standards by relative link rather than restating them.
