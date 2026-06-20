# Cost Estimate — &lt;project-name&gt;

> A defensible estimate of what this project costs to run, tied to explicit load assumptions. When the assumptions change materially, redo the estimate.

## Document metadata

| Field | Value |
|---|---|
| Owner | `<architect / owner>` |
| Status | Draft / Reviewed / Approved |
| Currency | `<currency>` (default USD) |
| Estimate horizon | `<period>` (default monthly) |
| Last updated | `<YYYY-MM-DD>` |
| Assumptions reviewed by | `<reviewer>` |

---

## 1. Workload assumptions

State the load this estimate depends on. If these change materially, redo the estimate.

| Assumption | Value | Source |
|---|---|---|
| Monthly active users | `<value>` | `<source>` |
| Monthly requests | `<value>` | `<source>` |
| Monthly outbound messages / emails | `<value>` | `<source>` |
| Average data store size | `<value>` | `<source>` |
| Events / jobs per month | `<value>` | `<source>` |
| Peak concurrency | `<value>` | `<source>` |

---

## 2. Recurring infrastructure

Itemize every paid component. Start with the cheapest plausible tier; the review can upgrade individual line items with justification.

| Component | Tier / SKU | Cost (low) | Cost (expected) | Cost (high) | Notes |
|---|---|---|---|---|---|
| Hosting / compute | `<tier>` | `<low>` | `<expected>` | `<high>` | `<notes>` |
| Database | `<tier>` | `<low>` | `<expected>` | `<high>` | `<notes>` |
| Object / file storage | `<tier>` | `<low>` | `<expected>` | `<high>` | `<notes>` |
| Secret store | `<tier>` | `<low>` | `<expected>` | `<high>` | `<notes>` |
| Logging / metrics | `<tier>` | `<low>` | `<expected>` | `<high>` | Volume-based; cap ingestion in non-prod |
| Log retention | `<tier>` | `<low>` | `<expected>` | `<high>` | Retention drives cost |
| CDN | `<tier>` | `<low>` | `<expected>` | `<high>` | `<notes>` |
| Custom domain + certificate | `<tier>` | `<low>` | `<expected>` | `<high>` | Often bundled with hosting |

---

## 3. External providers

Per-transaction or per-unit costs from third parties.

| Provider | Pricing model | Expected monthly cost | Notes |
|---|---|---|---|
| Email / messaging | Per message | `<cost>` | `<notes>` |
| Payments | Percent + fixed per transaction | `<cost>` | Adjust for the actual transaction mix |
| Auth provider | Per MAU | `<cost>` | `<notes>` |
| Other API | Per call / per item | `<cost>` | Note free / sandbox tiers |

---

## 4. One-time costs

| Item | Cost | Notes |
|---|---|---|
| Domain registration | `<cost>` | `<notes>` |
| Penetration test | `<cost>` | If applicable |
| Provider activation | `<cost>` | Usually zero |

---

## 5. Total

| Scenario | Monthly cost |
|---|---|
| Low usage (idle baseline) | `<cost>` |
| Expected usage at v1 success criteria | `<cost>` |
| High / stress scenario (5x expected) | `<cost>` |

---

## 6. Cost-control levers

What knobs exist if the bill runs higher than planned?

- Logging / metrics ingestion sampling
- Log retention window
- Compute model (always-on vs. on-demand / serverless)
- Messaging-stream consolidation
- Database tier step-down
- CDN cache TTLs

---

## 7. Re-estimate triggers

Revisit this estimate when any of the following happen:

- Monthly active users exceed the assumption above by 50%
- A new external integration is added
- A new region is added
- A major component changes (database swap, hosting-model swap)
- 90 days have passed since the last estimate

---

## 8. Open questions

| Question | Owner | Needed by |
|---|---|---|
| `<question>` | `<owner>` | `<date>` |
