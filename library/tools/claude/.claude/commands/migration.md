---
description: Perform a migration safely and incrementally
argument-hint: "<what to migrate>"
---

Perform this migration safely and incrementally: $ARGUMENTS

1. **Map the blast radius** — find every affected call site/file first; list them.
2. **Strategy** — incremental vs. big-bang; prefer incremental with a compatibility shim.
3. **Sequence** — order steps so the build stays green between each; note irreversible steps and their rollback.
4. **Execute** — one cohesive slice at a time; run tests after each.
5. **Verify** — full build, tests, lint, typecheck. Validate data migrations on a copy first.
6. **Summarize** — what moved, what's left, rollback procedure.

Never run a destructive/irreversible step without surfacing it first.
