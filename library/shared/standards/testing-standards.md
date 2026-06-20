# Testing Standards

- **Test behavior, not implementation.** Assert on observable outcomes so refactors don't break tests needlessly.
- **Cover the happy path + key edge cases**: empty/null, boundaries, error paths, concurrency where relevant.
- **One reason to fail per test.** Clear arrange/act/assert; descriptive test names.
- **Deterministic.** No real time, network, or randomness without control; isolate with fakes/fixtures.
- **Fast feedback.** Unit tests run in seconds; reserve slow integration/e2e for the critical paths.
- **Test pyramid:** many unit, fewer integration, few end-to-end. Add a regression test with every bug fix.
- **Coverage is a signal, not a goal.** Prioritize critical and risky paths over a percentage.
- **CI runs the full suite** and blocks merge on failure (see [ci-cd-standards](ci-cd-standards.md)).

## Naming convention

Name the scenario and the expectation, not the function: `method_condition_expectedResult`.

```
add_withNegativeAmount_throwsValidationError
parseDate_emptyString_returnsNull
GET_/orders/{id}_whenMissing_returns404
```

## Arrange / Act / Assert

Keep the three phases visually separate; one logical assertion per test.

```ts
test("applyDiscount caps total at zero", () => {
  // Arrange
  const cart = new Cart({ subtotal: 50 });
  // Act
  cart.applyDiscount({ amount: 80 });
  // Assert
  expect(cart.total).toBe(0);
});
```

- **Fakes over mocks** where you can — assert on outcomes, not on "was this method called".
- **No logic in tests** (no loops/conditionals deciding the expected value); spell it out.
- **One concept per test file** mirrors one unit of production code.
