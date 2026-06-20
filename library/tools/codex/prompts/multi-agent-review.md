Run a comprehensive review of this repository from four perspectives. Do not modify production code; if you write files, only create markdown under review/.

First gather shared context: repo structure, README, build/test/CI config, the stack, and the test/lint/typecheck/build commands.

Then produce four reports, each adopting the matching role spec from library/shared/agents/:
- Quality engineer → review/qe-findings.md
- Security engineer → review/security-findings.md
- Architect → review/architecture-findings.md
- Project/product manager → review/product-pm-findings.md

Severity: Critical | High | Medium | Low. Each finding: title, severity, area, evidence (file:line), what was checked, why it matters, validation, fix, effort, confidence.

Finally write review/consolidated-review.md: overview, top 10 findings, cross-cutting themes, merged duplicates, action plan (now/next/later), risk matrix.
