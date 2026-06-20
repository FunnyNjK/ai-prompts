# Incident Post-Mortem — &lt;incident-title&gt;

> Blameless post-incident review. The goal is a more resilient system, not blame. Be specific and honest — the next person reading this was not in the room. Write "none" where a section does not apply; do not delete the section.

## Document metadata

| Field | Value |
|---|---|
| Incident ID | `<id>` |
| Severity | SEV1 / SEV2 / SEV3 |
| Status | Investigating / Mitigated / Resolved |
| Detected | `<YYYY-MM-DD HH:MM>` UTC |
| Resolved | `<YYYY-MM-DD HH:MM>` UTC |
| Author | `<author>` |
| Reviewers | `<reviewers>` |

## Severity reference

- **SEV1** — major outage or data loss; user-facing and widespread.
- **SEV2** — partial outage or degraded function; a workaround exists.
- **SEV3** — minor or contained; little user impact.

## Summary

Two or three sentences: what happened, when, and the user-visible effect — written so someone with no context understands it.

## Impact

- **Users affected:** `<how many, which segments>`
- **Functionality:** `<what did and did not work>`
- **Data:** `<loss, corruption, or exposure, or "none">`
- **Cost / revenue:** `<estimate, or "none">`

## Timeline (UTC)

| Time | Event |
|---|---|
| `<HH:MM>` | First signal or alert fired. |
| `<HH:MM>` | Acknowledged; investigation began. |
| `<HH:MM>` | Root cause identified. |
| `<HH:MM>` | Mitigation applied. |
| `<HH:MM>` | Resolved and confirmed. |

## Root cause

The specific technical cause. Be precise — "the deploy at 14:02 shipped a migration that removed a column default, so writes to the `orders` table began failing" beats "a database problem." If you ran the five whys, record them.

## Contributing factors

What made this possible, or worse than it had to be — a missing alert, a slow rollback, a gap in a check. System conditions, not people.

## What went well

- `<thing that worked>`

## What went poorly

- `<thing that didn't>`

## Action items

Each item is concrete, owned, and tracked as a real task so it does not get lost.

| Action | Owner | Type | Tracking ID |
|---|---|---|---|
| `<action>` | `<owner>` | prevent / detect / mitigate | `<ticket id>` |

## Lessons and feedback

What should change beyond this one project — a standard, a default, a template, or a monitoring threshold. Capture anything the team should carry forward so this class of incident is less likely next time.
