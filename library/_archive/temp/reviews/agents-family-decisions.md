# Agents Family Review Decisions

Scope: family key `agents.md` from the staged review map.

## Snapshot

- Total files in family: 38
- Canonical content files: 20
- Alias files: 18
- Distinct normalized content groups: 22

Data sources:
- `temp/reviews/agents-family-analysis.csv`
- `temp/reviews/agents-family-hash-groups.csv`

## Subgroup Decisions

### 1) Tool-and-stack alias files (Cursor and Windsurf)

Files:
- `agents/ai/by-tool-and-stack/cursor/*/AGENTS.md`
- `agents/ai/by-tool-and-stack/windsurf/*/AGENTS.md`

Observed:
- 18 files are alias documents.
- They collapse into 2 normalized alias text groups (expected for path-target differences).

Decision:
- Keep as alias files.

Reason:
- They preserve provenance and old paths without duplicating heavy content.

Action:
- No merge required.
- Keep routing targets valid after canonical renames.

---

### 2) Shared stack AGENTS files (stack-specific codex role)

Files:
- `agents/ai/by-stack/angular-typescript/AGENTS.md`
- `agents/ai/by-stack/dotnet-aspnet-core/AGENTS.md`
- `agents/ai/by-stack/go-services/AGENTS.md`
- `agents/ai/by-stack/nextjs-tailwind/AGENTS.md`
- `agents/ai/by-stack/python-django/AGENTS.md`
- `agents/ai/by-stack/python-fastapi/AGENTS.md`
- `agents/ai/by-stack/rust-axum/AGENTS.md`
- `agents/ai/by-stack/typescript-react/AGENTS.md`

Observed:
- Distinct per-stack content (one hash each).

Decision:
- Keep all 8.

Reason:
- These are legitimate stack-specific bases.

Action:
- Canonical destination should be under shared target-ai stack path.

---

### 3) Augment stack AGENTS files (tool+stack)

Files:
- `agents/ai/by-tool-and-stack/augment/angular-typescript/AGENTS.md`
- `agents/ai/by-tool-and-stack/augment/dotnet-aspnet-core/AGENTS.md`
- `agents/ai/by-tool-and-stack/augment/go-services/AGENTS.md`
- `agents/ai/by-tool-and-stack/augment/nextjs-tailwind/AGENTS.md`
- `agents/ai/by-tool-and-stack/augment/python-django/AGENTS.md`
- `agents/ai/by-tool-and-stack/augment/python-fastapi/AGENTS.md`
- `agents/ai/by-tool-and-stack/augment/rust-axum/AGENTS.md`
- `agents/ai/by-tool-and-stack/augment/typescript-react/AGENTS.md`

Observed:
- Distinct hashes from shared stack files, likely from tool-specific header and framing.
- File sizes match corresponding shared stack files closely.

Decision:
- Mark for merge (convert to aliases) after approval.

Reason:
- Pairwise similarity against shared stack AGENTS is extremely high (3-gram Jaccard 0.9974 to 0.9979 across all 8 stacks).
- File sizes are identical for every augment/shared pair.
- Differences appear to be wrapper/title framing rather than substantive guidance.

Action:
- Convert all 8 augment stack AGENTS files to alias docs targeting their shared stack counterparts.
- Keep `agents/ai/by-tool/augment/AGENTS.md` as the tool-level augment anchor.
- Evidence file: `temp/reviews/agents-augment-vs-shared.csv`.

---

### 4) Single-tool generic AGENTS files

Files:
- `agents/ai/by-tool/augment/AGENTS.md`
- `agents/ai/by-tool/cursor/AGENTS.md`
- `agents/ai/by-tool/windsurf/AGENTS.md`

Observed:
- 3 distinct generic tool-level files.

Decision:
- Keep all 3.

Reason:
- They serve as top-level tool defaults and complement stack-level files.

Action:
- Keep as first-class canonical files.

---

### 5) Project-family AGENTS files

Files:
- `agents/ai-app-factory/AGENTS.md`
- `agents/ai-app-factory/templates/project-skeleton/AGENTS.md`
- `agents/ai-starter/AGENTS.md`

Observed:
- Distinct project governance / skeleton-specific content.

Decision:
- Keep all 3.

Reason:
- Different scope and lifecycle role.

Action:
- No dedupe.

## Recommended Follow-up Order

1. Review pairwise shared-stack vs augment-stack files for each stack.
2. Approve conversion of low-delta augment variants to alias docs where safe.
3. Re-run dedupe analysis and refresh index counts.
