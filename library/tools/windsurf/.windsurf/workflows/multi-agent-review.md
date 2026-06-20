---
description: "Comprehensive multi-persona repository review — six reviewers, findings written under review/"
---

Run a comprehensive multi-persona review of this repository. Work through all six reviewer roles below; each inspects the repo independently and produces a findings report. **Do not modify production code.** If you write files, only create markdown reports under `review/`.

## Before reviewing
1. Inspect the repo structure; read README, build/package files, test and CI config, and any AGENTS/CLAUDE docs.
2. Identify the stack, purpose, and the test/lint/typecheck/build commands.
3. Carry that common context into every persona below.

## Reviewers
Adopt each role in turn (the matching `*-reviewer` workflows hold the full spec for each). Write one report per role:

- **Architecture** → `review/architecture-findings.md` — module boundaries, coupling/cohesion, data flow, scalability, long-term maintainability.
- **Developer** → `review/developer-findings.md` — readability, maintainability, duplication, error handling, API ergonomics, idiomatic usage.
- **Quality engineer** → `review/quality-findings.md` — test structure, coverage risks, untested critical paths, flaky-test risk, CI quality gates.
- **Security engineer** → `review/security-findings.md` — authn/authz, injection, secrets and dependency risk, unsafe I/O, OWASP-style risks.
- **Project manager** → `review/project-manager-findings.md` — delivery risk, release/operational readiness, documentation gaps, dependency and sequencing concerns.
- **Business analyst** → `review/business-analyst-findings.md` — business capabilities, key workflows, embedded business rules, requirement gaps and ambiguities.

## Severity rubric (all findings)
**Critical** (exploitable / data loss / app-breaking) · **High** (likely prod bug or major risk) · **Medium** (meaningful reliability/maintainability/UX issue) · **Low** (polish, minor gap).

Each finding includes: title, severity, area, evidence (file:line), what was checked, why it matters, validation method, recommended fix, estimated effort, confidence.

## Consolidate
After all six reports, write `review/consolidated-review.md`: repo overview, top 10 findings across areas, cross-cutting themes, merged duplicates, an action plan (now / next / later), and a risk matrix. Prefer evidence over speculation; mark anything unvalidated as Medium/Low confidence.
