# Error-Handling Standards

How code reacts when something goes wrong. Pairs with [coding-standards](coding-standards.md); surfaces through [api-standards](api-standards.md).

- **Errors vs. exceptions.** Use return values / `Result` types for *expected* failures (validation, not-found); reserve exceptions/panics for *truly exceptional* states. Don't use exceptions for control flow.
- **Wrap, don't swallow.** Catch only to add context or recover. Re-throw or return wrapped — never an empty `catch {}`.
- **Add context as it propagates.** Each layer should explain *what it was doing*, preserving the original cause.
- **Fail fast and loud** at startup/config errors; degrade gracefully for transient runtime ones.
- **User-facing vs. internal.** Show users a safe, actionable message; log the stack/detail internally. Never leak internals (see [security-standards](security-standards.md)).
- **Clean up reliably.** Release resources in `finally` / `defer` / `using` even on the error path.

## Retry, backoff, circuit-break

- **Retry only idempotent, transient failures** (timeouts, 503, throttling). Never retry a 400/validation error.
- **Exponential backoff + jitter**; cap attempts (e.g. 3) and total time.
- **Circuit breaker** for a repeatedly failing dependency: open after N failures, fail fast, half-open to probe recovery.

## Language examples

```go
// Go — wrap with %w so callers can inspect the cause
if err != nil {
    return fmt.Errorf("load user %s: %w", id, err)
}
```
```ts
// TypeScript — preserve the cause, add context
try { await charge(order); }
catch (err) { throw new Error(`charge failed for ${order.id}`, { cause: err }); }
```
```python
# Python — chain, don't mask
try:
    parse(payload)
except ValueError as e:
    raise InvalidPayloadError("could not parse webhook") from e
```
