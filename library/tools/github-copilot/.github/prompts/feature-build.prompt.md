---
mode: agent
description: "Build a feature end to end in small, reviewable, tested steps."
---

Build the feature described below end to end, in small reviewable steps.

**Feature:** ${input:feature:Describe the feature to build}

Process:
1. **Clarify** — restate the goal and list assumptions; ask only blocking questions.
2. **Plan** — outline the change: files to touch, data model, API surface, edge cases. Keep it minimal and aligned with existing patterns.
3. **Implement** — write code that matches the surrounding style. Small, coherent commits.
4. **Test** — add/adjust tests for the happy path and key edge cases.
5. **Verify** — run the build, tests, lint, and typecheck. Report real results.
6. **Summarize** — what changed, how it was verified, and any follow-ups.

Constraints:
- Don't introduce new dependencies without flagging them.
- Follow existing conventions and the repo's coding standards.
- Leave the tree green: no failing tests, no broken build.
