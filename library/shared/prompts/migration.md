# Prompt: Migration

Tool-neutral task prompt. Render per CLI (e.g. `tools/claude/.claude/commands/migration.md`).

---

Perform the migration described below safely and incrementally.

**Migration:** <describe: framework/version bump, API change, data migration, refactor sweep>

Process:
1. **Map the blast radius** — find every call site / affected file before changing anything. List them.
2. **Strategy** — choose incremental vs. big-bang; prefer incremental with a compatibility shim where possible.
3. **Sequence** — order the steps so the build stays green between each. Note any irreversible steps (esp. data migrations) and their rollback.
4. **Execute** — change one cohesive slice at a time; run tests after each.
5. **Verify** — full build, tests, lint, typecheck. For data migrations, validate on a copy first.
6. **Summarize** — what moved, what's left, rollback procedure.

Constraints:
- Never run a destructive or irreversible step without surfacing it first.
- Preserve behavior unless the migration explicitly changes it.
- Follow [coding](../standards/coding-standards.md) and [ci-cd](../standards/ci-cd-standards.md) standards.
