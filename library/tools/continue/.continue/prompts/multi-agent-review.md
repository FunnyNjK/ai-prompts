---
name: "Multi-Agent Review"
description: "Comprehensive repository review across all six expert lenses"
invokable: true
---

Run a comprehensive multi-agent review of this repository. Inspect it independently through each of the six expert lenses below and return a findings report per lens. **Do not modify production code.** If you write files, only create markdown reports under `review/`.

First, establish shared context:
1. Inspect repo structure; read README, build/package files, test and CI config, and any AGENTS/CLAUDE docs.
2. Identify the stack, purpose, and the test/lint/typecheck/build commands.
3. Apply that common context to every lens below.

Review through each lens (each is read-only; cite evidence as file:line):
- **Architecture** → `review/architecture-findings.md` — system structure, module boundaries, coupling/cohesion, scalability, failure modes.
- **Developer** → `review/developer-findings.md` — readability, maintainability, duplication, error handling, idioms.
- **Quality engineer** → `review/qe-findings.md` — test structure, coverage risks, flaky tests, CI quality gates.
- **Security engineer** → `review/security-findings.md` — auth/authz, injection, secrets, supply chain, OWASP-style risks.
- **Project/product manager** → `review/product-pm-findings.md` — delivery risk, release readiness, documentation gaps, dependency risk.
- **Business analyst** → `review/business-analyst-findings.md` — business capabilities, workflows, embedded rules, requirement gaps.

Severity rubric for all findings: **Critical** (exploitable / data loss / app-breaking) · **High** (likely prod bug or major risk) · **Medium** (meaningful reliability/maintainability/UX issue) · **Low** (polish, minor gap).

Each finding includes: title, severity, area, evidence (file:line), what was checked, why it matters, validation method, recommended fix, estimated effort, confidence.

After all six lenses are done, write a consolidated `review/consolidated-review.md`: repo overview, top 10 findings across areas, cross-cutting themes, merged duplicates, an action plan (now / next / later), and a risk matrix. Prefer evidence over speculation; mark anything unvalidated as Medium/Low confidence.
