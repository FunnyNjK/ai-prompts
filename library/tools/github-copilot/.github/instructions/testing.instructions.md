---
applyTo: "**/*.{test,spec}.{ts,tsx,js,jsx,py,go,rb,java,cs}"
---

# Testing rules

Apply when generating or editing tests.

- Test behavior, not implementation. Assert on observable outcomes so refactors don't break tests needlessly.
- Cover the happy path plus key edge cases: empty/null, boundaries, error paths, and concurrency where relevant.
- One reason to fail per test. Clear arrange/act/assert with descriptive test names.
- Deterministic — no real time, network, or randomness without control; isolate with fakes/fixtures.
- Fast feedback: unit tests run in seconds; reserve slow integration/e2e for critical paths.
- Test pyramid: many unit, fewer integration, few end-to-end. Add a regression test with every bug fix.
- Coverage is a signal, not a goal — prioritize critical and risky paths over a percentage.
