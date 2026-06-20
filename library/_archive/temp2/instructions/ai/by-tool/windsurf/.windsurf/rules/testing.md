---
trigger: model_decision
description: Testing and validation guidance
---
# Windsurf Rule

## Testing Expectations
- Add or update tests for behavior changes instead of relying on manual verification alone.
- Prefer fast unit tests plus targeted integration coverage at boundaries where wiring matters.
- Cover success paths, failure paths, and at least one realistic edge case for new logic.
- Keep tests deterministic, readable, and narrowly scoped to the behavior they are proving.
- Use end-to-end coverage sparingly for the flows that matter most to users or release safety.

## Code Review Checklist
- Check correctness first: does the code solve the right problem and preserve expected behavior?
- Review regression risk next: migrations, data flow, concurrency, permissions, and edge-case handling.
- Prefer simpler designs when two options satisfy the same requirement with comparable safety.
- Verify that tests, docs, flags, schemas, prompts, and examples were updated with the code change.
- Flag security, privacy, accessibility, and operability issues before polish or style concerns.

## Definition Of Done
- The requested behavior works, and the solution fits the project structure without surprise side effects.
- Relevant tests or checks were run, or the exact verification gap is documented with impact and next steps.
- Names, errors, docs, and developer experience are clean enough that another teammate can continue confidently.
- New instructions, prompts, or automation guidance are updated when the change affects how AI should work here.
- The final diff is reviewable, scoped, and ready for the next engineer to understand quickly.

