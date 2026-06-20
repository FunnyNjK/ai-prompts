# Release Checklist — &lt;project-name&gt;

> Run through this before shipping a release. Tick what applies, strike what doesn't, and record the rollback plan before you deploy — not after.

## Release metadata

| Field | Value |
|---|---|
| Release version | `<version>` |
| Release date | `<YYYY-MM-DD>` |
| Release owner | `<owner>` |
| Technical approver | `<approver>` |
| Quality approver | `<approver>` |
| Business approver | `<approver>` |
| Last updated | `<YYYY-MM-DD>` |

---

## Build verification

- [ ] Production build succeeds.
- [ ] Linting passes.
- [ ] Type checking passes.
- [ ] Unit tests pass.
- [ ] Integration tests pass.
- [ ] E2E tests pass, or known exceptions are documented.
- [ ] Build artifact is produced correctly.

---

## Configuration verification

- [ ] Required environment variables are configured.
- [ ] No production secrets are stored in source control.
- [ ] API URLs are correct.
- [ ] Allowed origins are correct.
- [ ] Feature flags are set correctly.
- [ ] Provider keys are environment-appropriate.

---

## Infrastructure verification

- [ ] Hosting resource exists.
- [ ] Database / storage resources exist.
- [ ] Secret store exists if required.
- [ ] Service identity / permissions are correct.
- [ ] Logging is enabled.
- [ ] Monitoring is enabled.
- [ ] Alerts are configured if required.

---

## Integration verification

- [ ] External provider credentials are correct.
- [ ] Webhook endpoints are configured.
- [ ] Webhook secrets are configured.
- [ ] Third-party environment (sandbox vs. live) is correct.
- [ ] A test event succeeds end to end where applicable.

---

## Security verification

- [ ] No secrets in the repository.
- [ ] Auth required where expected.
- [ ] Authorization enforced.
- [ ] Webhook signatures verified.
- [ ] Sensitive data kept out of logs.
- [ ] CORS configured.
- [ ] Security headers configured where applicable.

---

## Functional smoke test

- [ ] Home / entry point loads.
- [ ] Main user journey works.
- [ ] Forms validate correctly.
- [ ] API returns expected responses.
- [ ] Notification / email workflow works if applicable.
- [ ] Payment or financial flow works in test mode if applicable.
- [ ] Error states are usable.

---

## Accessibility smoke test

- [ ] App is keyboard usable.
- [ ] Form fields have labels.
- [ ] Focus indicators are visible.
- [ ] Obvious contrast issues are resolved.
- [ ] Error messages are understandable.

---

## Rollback plan

Describe exactly how to roll back this release:

1. `<step>`
2. `<step>`
3. `<step>`

---

## Post-release validation

- [ ] Production URL loads.
- [ ] Logs show no immediate errors.
- [ ] A test transaction / form / API call completed.
- [ ] Monitoring checked.
- [ ] Stakeholders notified.

---

## Release decision

Choose one:

- [ ] Release approved.
- [ ] Release approved with known risks.
- [ ] Release blocked.

Known risks:

- `<risk and its owner>`
