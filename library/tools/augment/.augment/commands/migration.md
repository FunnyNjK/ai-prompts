Perform the described migration (version bump, API change, data migration, refactor sweep) safely and incrementally.

1. Map the blast radius — find every call site / affected file before changing anything. List them.
2. Strategy — incremental vs. big-bang; prefer incremental with a compatibility shim.
3. Sequence — order steps so the build stays green between each. Note irreversible steps and their rollback.
4. Execute — change one cohesive slice at a time; run tests after each.
5. Verify — full build, tests, lint, typecheck. For data migrations, validate on a copy first.
6. Summarize — what moved, what's left, rollback procedure.

Never run a destructive or irreversible step without surfacing it first. Preserve behavior unless the migration explicitly changes it.
