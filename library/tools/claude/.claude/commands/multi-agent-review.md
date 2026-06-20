---
description: Comprehensive parallel repository review using the six reviewer subagents
---

Run a comprehensive multi-agent review of this repository. **Do not modify production code.** If you write files, only create markdown reports under `review/`.

First, gather shared context: inspect repo structure; read README, build/package files, test and CI config; identify the stack, purpose, and the test/lint/typecheck/build commands.

Then spawn these subagents in parallel and have each write a report:
- `quality-reviewer` → `review/qe-findings.md`
- `security-reviewer` → `review/security-findings.md`
- `architecture-reviewer` → `review/architecture-findings.md`
- `developer-reviewer` → `review/developer-findings.md`
- `project-manager-reviewer` → `review/product-pm-findings.md`
- `business-analyst-reviewer` → `review/ba-findings.md`

Severity: **Critical** (exploitable / data loss / app-breaking) · **High** (likely prod bug or major risk) · **Medium** (meaningful reliability/maintainability/UX) · **Low** (polish). Each finding: title, severity, area, evidence (file:line), what was checked, why it matters, validation, fix, effort, confidence.

After all finish, write `review/consolidated-review.md`: repo overview, top 10 findings, cross-cutting themes, merged duplicates, action plan (now/next/later), and a risk matrix. Evidence over speculation.
