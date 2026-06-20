---
trigger: model_decision
description: Backend and service work guidance
---
# Windsurf Rule

## Coding Standards
- Favor clear control flow and explicit data movement over clever abstractions or compressed one-liners.
- Keep functions, methods, and components focused on one responsibility and one level of abstraction.
- Handle errors, nullability, retries, and user-facing failure modes intentionally rather than implicitly.
- Preserve public APIs and contracts unless the task explicitly includes a breaking change.
- Add short comments only when the intent or tradeoff would otherwise be hard to infer from the code.
- Prefer deterministic, idempotent behavior for automation, scripts, generators, and background jobs.

## Architecture Boundaries
- Keep transport, UI, persistence, and infrastructure details at the edges of the system.
- Move business rules into testable units that can be exercised without network or framework bootstrapping.
- Depend on explicit seams for external services, file systems, queues, caches, and third-party SDKs.
- Avoid cross-layer shortcuts that save time now but obscure ownership or increase hidden coupling.
- When no project pattern exists yet, prefer feature-oriented organization over dumping everything into generic folders.

## Testing Expectations
- Add or update tests for behavior changes instead of relying on manual verification alone.
- Prefer fast unit tests plus targeted integration coverage at boundaries where wiring matters.
- Cover success paths, failure paths, and at least one realistic edge case for new logic.
- Keep tests deterministic, readable, and narrowly scoped to the behavior they are proving.
- Use end-to-end coverage sparingly for the flows that matter most to users or release safety.

## Security And Secrets
- Never hardcode secrets, credentials, tokens, or private endpoints in source, prompts, or examples.
- Use environment variables, secret stores, and least-privilege access patterns by default.
- Validate inbound data, encode outbound data appropriately, and avoid trusting client-supplied state.
- Do not log secrets, personal data, or privileged internal details unless explicitly required and protected.
- Scrutinize third-party packages, generated code, and copy-pasted snippets before adopting them.

