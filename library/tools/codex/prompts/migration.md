Perform this migration safely and incrementally: $1

1. Map the blast radius — find every affected call site/file first; list them.
2. Strategy — incremental vs. big-bang; prefer incremental with a compatibility shim.
3. Sequence — keep the build green between steps; note irreversible steps and rollback.
4. Execute — one slice at a time; run tests after each.
5. Verify — full build, tests, lint, typecheck. Validate data migrations on a copy first.
6. Summarize — what moved, what's left, rollback procedure.

Never run a destructive/irreversible step without surfacing it first.
