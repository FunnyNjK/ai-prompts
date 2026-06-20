Run a comprehensive multi-agent review of this repository. Work through each reviewer perspective below independently; each inspects the repo and returns a findings report. **Do not modify production code.** If you write files, only create markdown reports under `review/`.

Before reviewing:
1. Inspect repo structure; read README, build/package files, test and CI config, and any AGENTS/CLAUDE docs.
2. Identify the stack, purpose, and the test/lint/typecheck/build commands.
3. Carry that common context into every perspective.

Cover these six reviewer perspectives (each has a dedicated persona command in this kit):
- **Architecture** (`/architecture-reviewer`) → `review/architecture-findings.md`
- **Developer / code quality** (`/developer-reviewer`) → `review/developer-findings.md`
- **Quality engineer** (`/quality-reviewer`) → `review/qe-findings.md`
- **Security engineer** (`/security-reviewer`) → `review/security-findings.md`
- **Project / product manager** (`/project-manager-reviewer`) → `review/product-pm-findings.md`
- **Business analyst** (`/business-analyst-reviewer`) → `review/business-analyst-findings.md`

Severity rubric for all findings: **Critical** (exploitable / data loss / app-breaking) · **High** (likely prod bug or major risk) · **Medium** (meaningful reliability/maintainability/UX issue) · **Low** (polish, minor gap).

Each finding includes: title, severity, area, evidence (file:line), what was checked, why it matters, validation method, recommended fix, estimated effort, confidence.

After all perspectives finish, write a consolidated `review/consolidated-review.md`: repo overview, top 10 findings across areas, cross-cutting themes, merged duplicates, an action plan (now / next / later), and a risk matrix. Prefer evidence over speculation; mark anything unvalidated as Medium/Low confidence.
