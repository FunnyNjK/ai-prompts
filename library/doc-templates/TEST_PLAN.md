# Test Plan — &lt;project-name&gt;

> What gets tested, at which level, and the bar for release. Drives confidence, not coverage theater — prioritize by risk.

## Document metadata

| Field | Value |
|---|---|
| Owner | `<QA / quality reviewer>` |
| Status | Draft / Approved / Superseded |
| Last updated | `<YYYY-MM-DD>` |
| Source architecture | `<link or doc name>` |

---

## Quality objective

What confidence should this test plan provide? Name the failure modes it is meant to catch.

---

## Scope

### In scope

- `<area>`

### Out of scope

- `<area>`

---

## Risk matrix

Rank areas so test effort lands where failure hurts most.

| Area | Risk | Likelihood | Impact | Test priority |
|---|---|---|---|---|
| `<area>` | `<what could fail>` | Low / Medium / High | Low / Medium / High | Low / Medium / High |

---

## Acceptance criteria

- `<criterion that must pass for the feature to be accepted>`

---

## Test levels

### Unit tests

| Area | Test cases |
|---|---|
| Validation | `<cases>` |
| Business logic | `<cases>` |
| Utility functions | `<cases>` |

### Integration tests

| Integration | Test cases |
|---|---|
| Database | `<cases>` |
| External services | `<cases>` |
| Messaging / queues | `<cases>` |

### API tests

| Endpoint | Scenarios |
|---|---|
| `<endpoint>` | Success, validation error, auth error, dependency failure |

### UI / E2E tests

| User journey | Scenarios |
|---|---|
| `<journey>` | Happy path, validation, error state |

### Accessibility checks

- [ ] Keyboard navigation
- [ ] Labels and accessible names
- [ ] Color contrast
- [ ] Focus states
- [ ] Semantic headings
- [ ] Form errors announced clearly

### Security smoke checks

- [ ] No hardcoded secrets
- [ ] Protected endpoints require auth
- [ ] Authorization checked server-side
- [ ] Inputs validated
- [ ] Errors do not leak sensitive details
- [ ] Webhooks verify signatures
- [ ] CORS configured intentionally

### Performance checks

- [ ] Page-load target defined
- [ ] API latency target defined
- [ ] Critical queries reviewed
- [ ] Large payloads avoided
- [ ] Load test run if warranted

---

## Test data

| Data set | Purpose |
|---|---|
| `<data set>` | `<purpose>` |

---

## Regression suite

- `<test or suite that must pass on every release>`

---

## Release criteria

Release is acceptable when:

- [ ] Critical acceptance criteria pass.
- [ ] Automated tests pass.
- [ ] No unresolved blocker or critical defects exist.
- [ ] Security smoke checks pass.
- [ ] Accessibility baseline passes.
- [ ] Known risks are documented and accepted.
