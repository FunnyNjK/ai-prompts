# Project doc templates

Reusable, fill-in-the-blank engineering documents. Copy the ones you need into a project's `docs/`, replace every `<placeholder>`, and delete the sections that don't apply. They're tool-neutral and self-contained — no runtime dependency on the rest of this library.

## Templates

| Template | Use this when… | Related standard |
|---|---|---|
| [PROJECT.md](PROJECT.md) | Kicking off a project and you need a shared definition of scope, users, success criteria, and data handling. | [documentation-standards](../shared/standards/documentation-standards.md) |
| [ADR.md](ADR.md) | Recording one significant architecture or technology decision with its context and trade-offs. | — |
| [THREAT_MODEL.md](THREAT_MODEL.md) | The system handles Personal, Financial, Health, or Secret data and you need a structured pass over what could go wrong (STRIDE). | [security-standards](../shared/standards/security-standards.md) |
| [SECURITY.md](SECURITY.md) | Documenting the project's auth, authorization, data classification, secret management, and logging posture. | [security-standards](../shared/standards/security-standards.md) |
| [TEST_PLAN.md](TEST_PLAN.md) | Deciding what to test, at which level, and the bar a release must clear. | [testing-standards](../shared/standards/testing-standards.md) |
| [RUNBOOK.md](RUNBOOK.md) | Whoever is on call needs to run, deploy, troubleshoot, or maintain the system. | [observability-standards](../shared/standards/observability-standards.md) |
| [RELEASE_CHECKLIST.md](RELEASE_CHECKLIST.md) | About to ship a release and you want a final pass over build, config, security, and rollback. | [ci-cd-standards](../shared/standards/ci-cd-standards.md) |
| [SIGNOFF.md](SIGNOFF.md) | Capturing short written sign-offs from each reviewing perspective before a release ships. | — |
| [INCIDENT.md](INCIDENT.md) | Writing a blameless post-mortem after a production incident. | [observability-standards](../shared/standards/observability-standards.md) |
| [COST_ESTIMATE.md](COST_ESTIMATE.md) | Estimating what the project costs to run, tied to explicit load assumptions. | — |

## How to use

1. Copy the template into your project's `docs/` (rename if your team has a convention).
2. Fill in the metadata block and replace every `<placeholder>`.
3. Delete sections that don't apply rather than leaving them blank — a stale template is worse than a short one.
4. Keep the doc current as the project changes; the metadata's "Last updated" line should mean something.

The "Related standard" column links to this library's shared standards for maintainers cross-referencing the two — the templates themselves stay self-contained and carry no such links.
