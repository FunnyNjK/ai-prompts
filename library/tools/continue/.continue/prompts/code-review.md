---
name: "Code Review"
description: "Review the current change for correctness, security, and quality"
invokable: true
---

Review the current change (diff, PR, or branch) for correctness, security, and quality. Do not modify code — report findings.

Check for:
- **Correctness** — logic errors, off-by-one, null/undefined, race conditions, unhandled errors, broken edge cases.
- **Security** — injection, auth/authz gaps, secret exposure, unsafe input handling.
- **Performance** — N+1 queries, needless allocations, blocking I/O on hot paths.
- **Quality** — readability, duplication, naming, missing tests, dead code.

For each finding provide a row:

```
| Severity | Finding | Evidence (file:line) | Why it matters | Suggested fix |
```

Severity ∈ Critical | High | Medium | Low. Lead with the highest-severity items. If the change is clean, say so plainly.
