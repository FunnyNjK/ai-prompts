---
name: "Migration"
description: "Perform a framework/API/data migration safely and incrementally"
invokable: true
---

Perform the migration I describe (framework/version bump, API change, data migration, or refactor sweep) safely and incrementally.

1. **Map the blast radius** — find every call site / affected file before changing anything. List them.
2. **Strategy** — choose incremental vs. big-bang; prefer incremental with a compatibility shim where possible.
3. **Sequence** — order the steps so the build stays green between each. Note any irreversible steps (especially data migrations) and their rollback.
4. **Execute** — change one cohesive slice at a time; run tests after each.
5. **Verify** — full build, tests, lint, typecheck. For data migrations, validate on a copy first.
6. **Summarize** — what moved, what's left, and the rollback procedure.

Constraints: never run a destructive or irreversible step without surfacing it first; preserve behavior unless the migration explicitly changes it.
