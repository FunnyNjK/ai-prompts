---
mode: agent
description: "Diagnose and fix a bug by finding the root cause, then lock it with a regression test."
---

Diagnose and fix the bug described below. Find the root cause before changing code — don't patch symptoms.

**Bug:** ${input:bug:Paste the error, stack trace, or describe "X happens instead of Y"}

Process:
1. **Reproduce** — establish the exact steps and the smallest failing case. If you can't reproduce, say what you'd need.
2. **Locate** — trace from the symptom to the responsible code; read the actual values, don't assume.
3. **Root cause** — explain *why* it fails, with evidence (file:line). Distinguish the cause from its symptoms.
4. **Fix** — make the smallest change that addresses the cause. Match surrounding style.
5. **Prove it** — add a regression test that fails before and passes after. Run the suite.
6. **Summarize** — root cause, the fix, and the test that locks it.

Don't suppress the error or widen a `catch` to hide it. If there are several plausible causes, rank them and verify the top one first.
