# Library Governance

Generated: 2026-06-19

## Goal
Maintain a complete AI prompt/instruction library with minimal duplication while preserving source provenance.

## Canonicalization Rules
1. Exact duplicates are identified by normalized SHA-256 hash.
2. One canonical file is kept per exact-hash group.
3. Secondary copies are converted to alias documents that point to the canonical file.
4. Canonical/alias mappings are recorded in `canonical-manifest.json`.

## Near-Duplicate Rules
1. Near-duplicates are discovered by category-scoped 3-gram Jaccard similarity.
2. Pairs with score `>= 0.90` are high-priority manual review.
3. Keep both when role semantics differ (for example architect vs developer variants).
4. Consolidate to canonical + aliases when intent is identical.

## Naming Rules
1. Canonical paths should describe the target AI and the content role, not the source repository name.
2. Preferred canonical layout: `library/<category>/<target-ai>/<scope>/<filename>`.
3. Keep AI-native filenames stable when the tool expects them, such as `AGENTS.md`, `PROMPT-PACK.md`, and `.github/copilot-instructions.md`.
4. Use alias documents to preserve old source paths after a rename.
5. Keep provenance in the alias body or frontmatter, not in the canonical folder name.

## Import Workflow
1. Copy candidate markdown files into category/source paths.
2. Run:
   - `./library/_meta/dedupe-analysis.ps1`
3. Run:
   - `./library/_meta/generate-naming-map.ps1`
4. Review:
   - `library/_meta/exact-duplicates.json`
   - `library/_meta/near-duplicate-review.md`
   - `library/_meta/naming-plan.md`
5. Apply canonicalization for exact duplicates.
6. Regenerate `library/INDEX.md`.

## Source of Truth
1. Content index and health summary: `library/INDEX.md`
2. Machine inventory: `library/_meta/catalog.csv`
3. Exact duplicate groups: `library/_meta/exact-duplicates.json`
4. Near duplicate candidates: `library/_meta/near-duplicates.csv`
5. Canonical map: `library/_meta/canonical-manifest.json`
6. Human review queue: `library/_meta/near-duplicate-review.md`
7. Naming conventions: `library/_meta/naming-conventions.md`
8. Canonical path proposals: `library/_meta/naming-map.csv` and `library/_meta/naming-plan.md`
