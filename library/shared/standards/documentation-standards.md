# Documentation Standards

- **Every repo has a README** that explains what it is, how to run it, and how to test it — enough to onboard in minutes.
- **Document the "why".** Record non-obvious decisions as short ADRs; code shows the "what".
- **Keep docs next to code** and update them in the same change. Stale docs are worse than none.
- **Runbooks for operations:** how to deploy, roll back, and respond to common failures.
- **Public APIs are documented** with examples (see [api-standards](api-standards.md)).
- **Write for the reader who's new.** Define jargon; link rather than repeat.
- **Examples over prose** where a snippet is clearer than a paragraph.

## README checklist

A README should answer, in order:

- [ ] **What & why** — one-line purpose, then a short paragraph.
- [ ] **Prerequisites** — runtime/versions, accounts, tools.
- [ ] **Install** — exact commands to get a working checkout.
- [ ] **Run** — start it locally; required env vars (point to `.env.example`).
- [ ] **Test** — the single command that runs the suite.
- [ ] **Build / deploy** — how an artifact ships (see [ci-cd-standards](ci-cd-standards.md)).
- [ ] **Architecture / layout** — a few lines or a link to deeper docs.
- [ ] **License & contributing** — how to contribute (see [git-workflow-standards](git-workflow-standards.md)).

## ADR template

One short markdown file per decision in `docs/adr/NNNN-title.md`:

```
# NNNN. <decision title>
Status: accepted | superseded by NNNN | Date: 2026-06-20
Context: <the forces and constraints>
Decision: <what we chose>
Consequences: <trade-offs, what this rules out>
```
