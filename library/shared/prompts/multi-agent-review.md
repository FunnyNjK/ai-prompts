# Prompt: Multi-Agent Review

Tool-neutral task prompt for a comprehensive, parallel repository review. Render per CLI (e.g. `tools/claude/.claude/commands/multi-agent-review.md`). Pairs with the personas in [`../agents/`](../agents/).

---

Run a comprehensive multi-agent review of this repository. Spawn specialized reviewers in parallel; each inspects the repo independently and returns a findings report. **Do not modify production code.** If you write files, only create markdown reports under `review/`.

Before spawning agents:
1. Inspect repo structure; read README, build/package files, test and CI config, and any AGENTS/CLAUDE docs.
2. Identify the stack, purpose, and the test/lint/typecheck/build commands.
3. Share that common context with every agent.

Spawn these reviewers (full specs in [`../agents/`](../agents/)):
- **Quality engineer** → `review/qe-findings.md`
- **Security engineer** → `review/security-findings.md`
- **Architect** → `review/architecture-findings.md`
- **Project/product manager** → `review/product-pm-findings.md`

Severity rubric for all findings: **Critical** (exploitable / data loss / app-breaking) · **High** (likely prod bug or major risk) · **Medium** (meaningful reliability/maintainability/UX issue) · **Low** (polish, minor gap).

Each finding includes: title, severity, area, evidence (file:line), what was checked, why it matters, validation method, recommended fix, estimated effort, confidence.

After all agents finish, write a consolidated `review/consolidated-review.md`: repo overview, top 10 findings across areas, cross-cutting themes, merged duplicates, an action plan (now / next / later), and a risk matrix. Prefer evidence over speculation; mark anything unvalidated as Medium/Low confidence.
