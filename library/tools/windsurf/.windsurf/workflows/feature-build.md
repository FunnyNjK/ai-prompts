---
description: "Build a feature end to end in small reviewable steps"
---

Build the feature described (or passed as input) end to end, in small reviewable steps.

1. Clarify — restate the goal and assumptions; ask only blocking questions.
2. Plan — files to touch, data model, API surface, edge cases. Minimal, aligned with existing patterns.
3. Implement — match the surrounding style; small coherent commits.
4. Test — happy path + key edge cases.
5. Verify — build, tests, lint, typecheck; report real results.
6. Summarize — what changed, how it was verified, follow-ups.

Don't add dependencies without flagging them. Don't commit/push unless asked. Leave the tree green.
