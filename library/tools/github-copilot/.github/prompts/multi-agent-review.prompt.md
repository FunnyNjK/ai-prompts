---
mode: agent
description: "Walk through all six review perspectives sequentially and write findings under review/."
---

Run a comprehensive multi-perspective review of this repository. Copilot chat modes can't run in parallel, so work through the six review perspectives **one at a time** in this single session. **Do not modify production code.** The only files you may write are markdown reports under `review/`.

First, establish shared context (do this once):
1. Inspect repo structure; read the README, build/package files, test and CI config, and any AGENTS/CLAUDE/copilot-instructions docs.
2. Identify the stack, purpose, and the test/lint/typecheck/build commands.
3. Carry that context into every perspective below.

Then take each perspective in turn. For each, adopt that reviewer's mindset (the matching chat mode in `.github/chatmodes/` has the full persona), inspect the repo independently, and write its report:

1. **Architecture** — system boundaries, coupling/cohesion, layering, data flow, scalability, framework choices → `review/architecture-findings.md`
2. **Developer** — readability, duplication, complexity, error handling, API ergonomics, idiomatic usage → `review/developer-findings.md`
3. **Quality** — test structure, coverage risks, untested critical paths, flaky/weak assertions, CI quality gates → `review/quality-findings.md`
4. **Security** — authn/authz, injection, secrets and supply chain, unsafe IO, SSRF/XSS/CSRF, weak crypto (safe static analysis only) → `review/security-findings.md`
5. **Project manager** — delivery risk, release/operational readiness, documentation gaps, dependency and sequencing concerns → `review/project-manager-findings.md`
6. **Business analyst** — business capabilities, embedded business rules, roles/permissions, product intent, requirement gaps → `review/business-analyst-findings.md`

Severity rubric for all findings: **Critical** (exploitable / data loss / app-breaking) · **High** (likely prod bug or major risk) · **Medium** (meaningful reliability/maintainability/UX issue) · **Low** (polish, minor gap).

Each finding includes: title, severity, area, evidence (file:line), what was checked, why it matters, validation method, recommended fix, estimated effort, confidence.

After all six perspectives are done, write a consolidated `review/consolidated-review.md`: repo overview, top 10 findings across areas, cross-cutting themes, merged duplicates, an action plan (now / next / later), and a risk matrix. Prefer evidence over speculation; mark anything unvalidated as Medium/Low confidence.
