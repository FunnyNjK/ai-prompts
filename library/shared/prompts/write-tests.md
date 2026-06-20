# Prompt: Write Tests

Tool-neutral task prompt. Render per CLI (e.g. `tools/claude/.claude/commands/write-tests.md`).

---

Add meaningful tests for the target below. Test behavior and contracts, not implementation details.

**Target:** <file, function, module, or feature>

Process:
1. **Map** — list the public behaviors, inputs, and outputs of the target.
2. **Cover** — happy path, edge cases (empty/null, boundaries), error paths, and any concurrency/ordering that matters.
3. **Write** — follow the project's existing test framework and conventions. One reason to fail per test; clear arrange/act/assert; descriptive names.
4. **Keep them honest** — assert on observable outcomes, not internals. Deterministic: no real time, network, or randomness without control.
5. **Run** — execute the suite; confirm the new tests pass and nothing else broke. Report coverage of the risky paths.

Don't write tests that just mirror the implementation or assert trivially. If the code is hard to test, note the design smell rather than contorting the test.
