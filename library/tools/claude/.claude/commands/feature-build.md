---
description: Build a feature end to end in small, verified steps
argument-hint: "<feature description>"
---

Build this feature end to end, in small reviewable steps: $ARGUMENTS

1. **Clarify** — restate the goal and assumptions; ask only blocking questions.
2. **Plan** — files to touch, data model, API surface, edge cases. Keep it minimal and aligned with existing patterns.
3. **Implement** — match the surrounding style; small coherent commits.
4. **Test** — happy path + key edge cases.
5. **Verify** — run build, tests, lint, typecheck; report real results.
6. **Summarize** — what changed, how it was verified, follow-ups.

Constraints: don't add dependencies without flagging them; don't commit/push unless asked; leave the tree green.
