Review the current change (diff, PR, or branch) for correctness, security, and quality. Do not modify code — report findings. $1

Check: correctness (logic, null/undefined, races, unhandled errors, edge cases), security (injection, authn/authz, secret exposure, unsafe input), performance (N+1, needless allocation, blocking I/O on hot paths), quality (readability, duplication, naming, missing tests, dead code).

For each finding: | Severity | Finding | Evidence (file:line) | Why it matters | Suggested fix |
Severity ∈ Critical | High | Medium | Low. Lead with the highest severity. If clean, say so.
