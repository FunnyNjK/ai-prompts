---
description: Write or update accurate documentation for a target, verified against the code
argument-hint: "<module, API, feature, or 'the repo README'>"
---

Write or update documentation for this target. Be accurate and concrete; documentation that drifts from the code is worse than none.

**Target:** $ARGUMENTS

Process:
1. **Read the code first** — document what it actually does, not what it should do. Verify every claim against the source.
2. **Know the reader** — onboarding dev, API consumer, or operator. Lead with what they need.
3. **Write** — clear structure, examples over prose, define jargon. For a README: what it is, install, run, test, configuration. For an API: each endpoint/function with parameters, returns, and an example. For operations: a runbook (deploy, roll back, common failures).
4. **Show, don't just tell** — include a working example or command for anything non-obvious.
5. **Place it well** — keep docs next to the code they describe so they're updated together.

Don't invent behavior or document aspirational features. If something is unclear in the code, flag it as a question rather than guessing.
