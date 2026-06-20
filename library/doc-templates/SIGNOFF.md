# Release Sign-off — &lt;project-name&gt; &lt;version&gt;

> Short written sign-offs from each reviewing perspective before a release ships. Each is a paragraph plus a checklist — a judgment, not a report. Skip a perspective that doesn't apply to your project, and combine perspectives one person owns. All sign-offs live in the PR description or the release artifact and reference what was reviewed.

---

## Architecture sign-off

**Decision:** Approved | Approved with notes | Blocked

**What I reviewed:**

- Architecture docs against the implemented system
- ADRs covering significant decisions
- The threat model against the implementation (if required)
- The cost estimate against the live cost shape under representative load
- Observability defaults

**Notes:**

In 2–6 sentences, what convinced you to approve, or what is blocking. Link any deviations to the ADR that covers them.

**Signed:** `<name>` (architecture) — `<YYYY-MM-DD>`

---

## Development sign-off

**Decision:** Approved | Approved with notes | Blocked

**What I reviewed:**

- Acceptance criteria against the build
- Test-suite results (unit, integration, E2E)
- `.env.example` and the built bundle for secret leakage
- `README.md` and `RUNBOOK.md` against the current implementation
- Any design deviations raised during the build

**Notes:**

In 2–6 sentences. Name known limitations and where they are documented. If approval is conditional, name the condition.

**Signed:** `<name>` (development) — `<YYYY-MM-DD>`

---

## Quality sign-off

**Decision:** Ready | Ready with documented risks | Not ready

**What I reviewed:**

- Test-plan execution results
- Critical user journeys against the running system
- Security smoke checks (secret scan, webhook verification, auth)
- Accessibility baseline (keyboard, labels, focus, contrast)
- Observability signal during a representative end-to-end run

**Notes:**

In 2–6 sentences. If "Ready with documented risks," link each risk explicitly and name residual coverage gaps.

**Signed:** `<name>` (quality) — `<YYYY-MM-DD>`

---

## Security sign-off

**Decision:** Pass | Pass with documented risks | Fail

**What I reviewed:**

- The security model and threat model (if present) against the implementation
- Secret scanning of the tree (no secrets beyond `.env.example` placeholders)
- Input validation, authorization, and webhook verification where applicable
- Dependency risk and unsafe file / network / shell behavior

**Notes:**

In 2–6 sentences. If "Pass with documented risks," link each risk explicitly and name its owner and re-review date.

**Signed:** `<name>` (security) — `<YYYY-MM-DD>`

---

## Code-review sign-off

**Decision:** Approved | Approved with notes | Blocked

**What I reviewed:**

- Readability, naming, and consistency across the codebase
- Duplication, dead code, and over-complex functions
- Consistency with the team's coding standards
- Refactors applied or deliberately deferred during the build

**Notes:**

In 2–6 sentences. Name any maintainability debt accepted into the release and where it is tracked.

**Signed:** `<name>` (code review) — `<YYYY-MM-DD>`

---

## Product / technical owner sign-off

**Decision:** Release approved | Release approved with accepted risks | Release blocked

**What I reviewed:**

- The business outcome each sign-off above asserts
- Documented risks and their owners
- The rollback plan in `RUNBOOK.md`
- Cost, support, and operational ownership after launch

**Notes:**

In 2–6 sentences. If risks are accepted, list each risk and its owner here.

**Accepted-risks re-review date:** none | `<YYYY-MM-DD>`

> "Release approved with accepted risks" without a real re-review date is not a valid sign-off. Replace the line above with `none` (no risks accepted) or the date the accepted risks will be re-reviewed.

**Signed:** `<name>` (product / technical owner) — `<YYYY-MM-DD>`
