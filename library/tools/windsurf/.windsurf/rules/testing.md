---
trigger: glob
description: "Testing conventions — render of testing standards"
globs: "**/*.{test,spec}.*,**/{tests,__tests__}/**,**/*_test.*"
---

# Testing conventions

- **Test behavior, not implementation.** Assert on observable outcomes so refactors don't break tests needlessly.
- **Cover the happy path + key edge cases**: empty/null, boundaries, error paths, concurrency where relevant.
- **One reason to fail per test.** Clear arrange/act/assert; descriptive test names.
- **Deterministic.** No real time, network, or randomness without control; isolate with fakes/fixtures.
- **Fast feedback.** Unit tests run in seconds; reserve slow integration/e2e for the critical paths.
- **Test pyramid:** many unit, fewer integration, few end-to-end. Add a regression test with every bug fix.
- **Coverage is a signal, not a goal.** Prioritize critical and risky paths over a percentage.
- **CI runs the full suite** and blocks merge on failure.

These are the testing baselines; apply them alongside the project's own test conventions.
