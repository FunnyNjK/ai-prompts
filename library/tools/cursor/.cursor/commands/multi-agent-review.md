Run a comprehensive multi-agent review of this repository. Inspect independently across roles and return findings reports. Do not modify production code — if you write files, only create markdown reports under `review/`.

First: inspect repo structure; read README, build/package files, test and CI config, AGENTS docs. Identify stack, purpose, and the test/lint/typecheck/build commands. Share that context across every role.

Review as each role (the shipped `/*-reviewer` commands carry the full specs):
- Quality engineer → `review/qe-findings.md`
- Security engineer → `review/security-findings.md`
- Architect → `review/architecture-findings.md`
- Developer → `review/developer-findings.md`
- Project/product manager → `review/product-pm-findings.md`
- Business analyst → `review/ba-findings.md`

Severity: Critical (exploitable / data loss / app-breaking) · High (likely prod bug or major risk) · Medium (reliability/maintainability/UX) · Low (polish). Each finding: title, severity, area, evidence (file:line), what was checked, why it matters, validation method, recommended fix, effort, confidence.

Then write `review/consolidated-review.md`: repo overview, top 10 findings, cross-cutting themes, merged duplicates, action plan (now / next / later), risk matrix. Prefer evidence over speculation; mark unvalidated items Medium/Low confidence.
