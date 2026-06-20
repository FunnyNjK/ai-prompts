# Threat Model — &lt;project-name&gt;

> A structured pass over what could go wrong, who could cause it, and what stops them. Ship one for any system that handles Personal, Financial, Health, or Secret data. Walk the trust boundaries, then apply STRIDE.

## Document metadata

| Field | Value |
|---|---|
| Owner | `<architect / security reviewer>` |
| Status | Draft / Reviewed / Approved |
| Last updated | `<YYYY-MM-DD>` |
| Source architecture | `<link or doc name>` |

---

## 1. Scope

What system or feature does this threat model cover? What is explicitly out of scope?

---

## 2. Assets

What is worth protecting? List every distinct asset and its sensitivity.

| Asset | Description | Sensitivity | Owner |
|---|---|---|---|
| `<asset>` | `<description>` | Public / Internal / Personal / Financial / Health / Secret | `<owner>` |

---

## 3. Trust boundaries and data flow

Use a diagram to show major components, the boundaries between trust zones, and the data crossing each boundary. Every boundary crossing is a place threats can apply.

```mermaid
flowchart LR
    User[End user] -.->|HTTPS| Web[Frontend]
    Web -.->|HTTPS| Api[Backend API]
    Api -.->|Internal| Db[(Database)]
    Api -.->|HTTPS| External[External provider]
```

List each boundary explicitly:

| Boundary | Crosses | What flows | Trust change |
|---|---|---|---|
| `<boundary>` | User → Frontend | `<data>` | Untrusted → Browser-trusted |

---

## 4. STRIDE analysis

For each component or boundary, walk the six STRIDE categories. Skip a category only when it genuinely does not apply — most apply more often than not.

### Spoofing — pretending to be someone you are not

| Threat | Affected component | Likelihood | Impact | Mitigation | Owner |
|---|---|---|---|---|---|
| `<threat>` | `<component>` | Low / Med / High | Low / Med / High | `<mitigation>` | `<owner>` |

### Tampering — modifying data or code without authorization

| Threat | Affected component | Likelihood | Impact | Mitigation | Owner |
|---|---|---|---|---|---|
| `<threat>` | `<component>` | Low / Med / High | Low / Med / High | `<mitigation>` | `<owner>` |

### Repudiation — denying that an action took place

| Threat | Affected component | Likelihood | Impact | Mitigation | Owner |
|---|---|---|---|---|---|
| `<threat>` | `<component>` | Low / Med / High | Low / Med / High | `<mitigation>` | `<owner>` |

### Information disclosure — leaking data that should be private

| Threat | Affected component | Likelihood | Impact | Mitigation | Owner |
|---|---|---|---|---|---|
| `<threat>` | `<component>` | Low / Med / High | Low / Med / High | `<mitigation>` | `<owner>` |

### Denial of service — making the system unavailable

| Threat | Affected component | Likelihood | Impact | Mitigation | Owner |
|---|---|---|---|---|---|
| `<threat>` | `<component>` | Low / Med / High | Low / Med / High | `<mitigation>` | `<owner>` |

### Elevation of privilege — doing things you are not authorized to do

| Threat | Affected component | Likelihood | Impact | Mitigation | Owner |
|---|---|---|---|---|---|
| `<threat>` | `<component>` | Low / Med / High | Low / Med / High | `<mitigation>` | `<owner>` |

---

## 5. Accepted risks

Risks that exist but the team has consciously accepted, with reasoning.

| Risk | Why accepted | Re-review date |
|---|---|---|
| `<risk>` | `<rationale>` | `<date>` |

---

## 6. Open questions

| Question | Owner | Needed by |
|---|---|---|
| `<question>` | `<owner>` | `<date>` |

---

## 7. Sign-off

- [ ] Architecture reviewer has reviewed and endorsed the model.
- [ ] Quality reviewer has confirmed coverage in the test plan.
- [ ] A developer has confirmed mitigations are implementable.
- [ ] Product / technical owner has approved the accepted risks.
