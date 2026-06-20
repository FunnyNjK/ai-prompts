---
description: "Review the current change for correctness, security, and quality"
---

Review the current change (diff, PR, or branch) for correctness, security, and quality. Do not modify code — report findings.

Check:
- Correctness — logic, null/undefined, races, unhandled errors, edge cases.
- Security — injection, authn/authz gaps, secret exposure, unsafe input.
- Performance — N+1 queries, needless allocation, blocking I/O on hot paths.
- Quality — readability, duplication, naming, missing tests, dead code.

For each finding: | Severity | Finding | Evidence (file:line) | Why it matters | Suggested fix |
Severity ∈ Critical | High | Medium | Low. Lead with the highest severity. If the change is clean, say so plainly.
