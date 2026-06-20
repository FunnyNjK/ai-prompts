---
trigger: model_decision
description: Frontend and UI work guidance
---
# Windsurf Rule

## Coding Standards
- Favor clear control flow and explicit data movement over clever abstractions or compressed one-liners.
- Keep functions, methods, and components focused on one responsibility and one level of abstraction.
- Handle errors, nullability, retries, and user-facing failure modes intentionally rather than implicitly.
- Preserve public APIs and contracts unless the task explicitly includes a breaking change.
- Add short comments only when the intent or tradeoff would otherwise be hard to infer from the code.
- Prefer deterministic, idempotent behavior for automation, scripts, generators, and background jobs.

## Naming Conventions
- Use descriptive domain language that explains intent instead of implementation trivia.
- Keep type, class, and component names noun-based and specific to the business concept they represent.
- Use verb-based names for actions, handlers, commands, migrations, and background jobs.
- Name booleans with `is`, `has`, `can`, `should`, or an equally explicit affirmative prefix.
- Avoid abbreviations unless the abbreviation is already standard in the ecosystem or product domain.
- Prefer consistency with nearby code over introducing a new naming scheme for a single change.

## Testing Expectations
- Add or update tests for behavior changes instead of relying on manual verification alone.
- Prefer fast unit tests plus targeted integration coverage at boundaries where wiring matters.
- Cover success paths, failure paths, and at least one realistic edge case for new logic.
- Keep tests deterministic, readable, and narrowly scoped to the behavior they are proving.
- Use end-to-end coverage sparingly for the flows that matter most to users or release safety.

## Documentation Expectations
- Update README, local runbooks, or setup notes whenever developer workflows or required steps change.
- Document public APIs, configuration flags, environment variables, and non-obvious operational constraints.
- Record design decisions near the code or in project docs when future maintainers will need the rationale.
- Keep examples copy-pasteable and aligned with the supported tooling and folder structure.
- When behavior is intentionally limited or deferred, document the boundary instead of implying full support.

