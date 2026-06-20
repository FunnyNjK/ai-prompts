# Project Brief — &lt;project-name&gt;

> A short, shared definition of what this project is, who it's for, and what "done" means for v1. Keep it current; it's the document every other doc references.

## Document metadata

| Field | Value |
|---|---|
| Owner | `<owner>` |
| Status | Draft / In review / Approved |
| Last updated | `<YYYY-MM-DD>` |
| Approval owner | `<product / technical owner>` |

## Project type

Choose one or more:

- Marketing site
- Static web app
- Full-stack web app
- API service
- Background / scheduled workflow
- Payments integration
- CLI tool
- Mobile app
- Other: `<describe>`

---

## Executive summary

Describe the project in 2–5 sentences. What is it, and why does it exist?

---

## Business goal

What outcome should this project create? State it so success is measurable.

---

## Target users

| User type | Description | Primary needs |
|---|---|---|
| `<type>` | `<who they are>` | `<what they need>` |

---

## Primary user journeys

1. `<journey>`
2. `<journey>`
3. `<journey>`

---

## In scope for v1

- `<feature>`

---

## Out of scope for v1

- `<explicitly excluded item>`

---

## Success criteria

Concrete, checkable conditions that mean v1 succeeded.

- `<criterion>`

---

## Constraints

| Constraint | Details |
|---|---|
| Timeline | `<deadline / milestones>` |
| Budget | `<budget>` |
| Technology | `<required / forbidden tech>` |
| Compliance | `<regulatory requirements>` |
| Maintenance | `<who maintains it after launch>` |

---

## Data classification

Classify every data type the project handles. Anything not on this list should never be stored.

| Data type | Classification | Stored where | Retention | Notes |
|---|---|---|---|---|
| `<data>` | Public / Internal / Personal / Financial / Health / Secret | `<store>` | `<retention>` | `<notes>` |

Definitions:

- **Public** — intended for the open web; needs integrity, not confidentiality.
- **Internal** — operational data; not catastrophic to leak, but not public.
- **Personal** — PII that identifies a person directly or indirectly (names, emails, user-linked IPs).
- **Financial** — payment metadata, account identifiers, transaction history.
- **Health** — protected health information; triggers stricter handling.
- **Secret** — credentials, API keys, tokens; never logged or returned to clients.

---

## Assumptions

- `<assumption the plan depends on>`

---

## Open questions

| Question | Owner | Needed by |
|---|---|---|
| `<question>` | `<owner>` | `<date>` |

---

## Stakeholders

| Name / role | Responsibility |
|---|---|
| `<product owner>` | Final decisions, priorities |
| `<technical lead>` | Design and trade-offs |
| `<developer>` | Implementation |
| `<reviewer / QA>` | Acceptance criteria and quality |
