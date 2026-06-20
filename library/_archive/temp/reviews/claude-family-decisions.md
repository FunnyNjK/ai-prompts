# Claude Family Review Decisions

Scope: family key `claude.md` from the staged review map.

## Snapshot

- Total files in family: 22
- Distinct normalized content groups: 22

Data sources:
- `temp/reviews/claude-family-analysis.csv`
- `temp/reviews/claude-family-hash-groups.csv`
- `temp/reviews/claude-tool-vs-shared.csv`

## Subgroup Decisions

### 1) Shared stack CLAUDE files

Files:
- `instructions/ai/by-stack/angular-typescript/CLAUDE.md`
- `instructions/ai/by-stack/dotnet-aspnet-core/CLAUDE.md`
- `instructions/ai/by-stack/go-services/CLAUDE.md`
- `instructions/ai/by-stack/nextjs-tailwind/CLAUDE.md`
- `instructions/ai/by-stack/python-django/CLAUDE.md`
- `instructions/ai/by-stack/python-fastapi/CLAUDE.md`
- `instructions/ai/by-stack/rust-axum/CLAUDE.md`
- `instructions/ai/by-stack/typescript-react/CLAUDE.md`

Observed:
- Distinct per-stack content (one hash each).

Decision:
- Keep all 8 as canonical stack bases.

Reason:
- These are legitimate stack-specific instruction sets.

Action:
- No dedupe action needed inside this subgroup.

---

### 2) Claude-code tool+stack CLAUDE files

Files:
- `instructions/ai/by-tool-and-stack/claude-code/angular-typescript/CLAUDE.md`
- `instructions/ai/by-tool-and-stack/claude-code/dotnet-aspnet-core/CLAUDE.md`
- `instructions/ai/by-tool-and-stack/claude-code/go-services/CLAUDE.md`
- `instructions/ai/by-tool-and-stack/claude-code/nextjs-tailwind/CLAUDE.md`
- `instructions/ai/by-tool-and-stack/claude-code/python-django/CLAUDE.md`
- `instructions/ai/by-tool-and-stack/claude-code/python-fastapi/CLAUDE.md`
- `instructions/ai/by-tool-and-stack/claude-code/rust-axum/CLAUDE.md`
- `instructions/ai/by-tool-and-stack/claude-code/typescript-react/CLAUDE.md`

Observed:
- Near-identical to corresponding shared stack files.
- Pairwise 3-gram Jaccard is 0.9979-0.9984 across all 8 stacks.
- Byte deltas are consistently +8 bytes vs shared files.

Decision:
- Mark for merge (convert to aliases) after approval.

Reason:
- Differences are limited to tool framing/title wrappers, not substantive instruction guidance.
- Keeping both full copies increases maintenance overhead with minimal value.

Action:
- Convert all 8 `by-tool-and-stack/claude-code/*/CLAUDE.md` files to alias docs pointing to matching `by-stack/*/CLAUDE.md` files.
- Keep `instructions/ai/by-tool/claude-code/CLAUDE.md` as the tool-level anchor.

---

### 3) Tool-level CLAUDE files

Files:
- `instructions/ai/by-tool/claude-code/CLAUDE.md`
- `instructions/ai/by-tool/augment/CLAUDE.md`

Observed:
- Distinct role and framing. Not stack-level duplicates.

Decision:
- Keep both.

Reason:
- They provide top-level tool behavior and compatibility guidance.

Action:
- No dedupe action.

---

### 4) Project/factory CLAUDE files

Files:
- `instructions/ai-app-factory/CLAUDE.md`
- `instructions/ai-app-factory/templates/project-skeleton/CLAUDE.md`
- `instructions/ai-starter/CLAUDE.md`
- `instructions/nucleus-ai/CLAUDE.md`

Observed:
- Different scopes and significantly different content sizes/purpose.

Decision:
- Keep all 4.

Reason:
- Distinct domain and lifecycle intent; not canonical duplicates.

Action:
- No dedupe action.

## Recommended Follow-up Order

1. Apply alias conversions for 8 claude-code stack files.
2. Re-run naming map / index generation to verify all links resolve.
3. Continue with next priority families (`starter.md`, `prompt-pack.md`, `copilot-instructions.md`).
