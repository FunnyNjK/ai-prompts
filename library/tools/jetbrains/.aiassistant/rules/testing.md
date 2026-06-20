<!-- JetBrains AI Assistant rule. Register in Settings | Tools | AI Assistant | Rules: add this file and set Rule type = By file patterns, with patterns covering your tests, e.g. `*.test.*, *.spec.*, *_test.*, tests/**, __tests__/**`. -->

# Testing rules

Apply when generating or editing tests.

- **Test behavior, not implementation.** Assert on observable outcomes so refactors don't break tests needlessly.
- **Cover the happy path + key edge cases**: empty/null, boundaries, error paths, concurrency where relevant.
- **One reason to fail per test.** Clear arrange/act/assert; descriptive test names.
- **Deterministic.** No real time, network, or randomness without control; isolate with fakes/fixtures.
- **Fast feedback.** Unit tests run in seconds; reserve slow integration/e2e for the critical paths.
- **Test pyramid:** many unit, fewer integration, few end-to-end. Add a regression test with every bug fix.
- **Coverage is a signal, not a goal.** Prioritize critical and risky paths over a percentage.
- **CI runs the full suite** and blocks merge on failure.
