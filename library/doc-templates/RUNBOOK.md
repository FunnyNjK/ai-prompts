# Runbook — &lt;project-name&gt;

> Operational instructions for running, deploying, troubleshooting, and maintaining this project. Written for whoever is on call — assume they have access but not context.

## Document metadata

| Field | Value |
|---|---|
| Owner | `<operator / technical owner>` |
| Status | Draft / Approved |
| Last updated | `<YYYY-MM-DD>` |
| Escalation owner | `<who to page>` |

---

## Local setup

### Prerequisites

- `<language / runtime version>`
- `<package manager>`
- `<CLI tools needed>`

### Install

```bash
<install commands>
```

### Configure environment

Copy the example environment file and fill in required values:

```bash
# macOS / Linux
cp .env.example .env.local

# Windows PowerShell
Copy-Item .env.example .env.local
```

### Run locally

```bash
<run command>
```

### Run tests

```bash
<test command>
```

---

## Environments

| Environment | URL | Purpose |
|---|---|---|
| Local | `localhost` | Developer testing |
| Dev | `<url>` | Shared testing |
| Staging | `<url>` | Release validation |
| Production | `<url>` | Live system |

---

## Environment variables

| Name | Required | Description |
|---|---|---|
| `<NAME>` | Yes / No | `<what it controls>` |

---

## Deployment

### Manual deployment

```bash
<deploy commands>
```

### CI/CD deployment

Describe the pipeline trigger and stages — what kicks it off, what runs, and how to tell a deploy succeeded.

---

## Common operational tasks

### Rotate a secret

1. Create the new secret value.
2. Update the configuration store or secret manager.
3. Restart or redeploy the app if required.
4. Verify the integration still works.
5. Revoke the old secret.

### Replay an event / webhook

1. Confirm the provider event ID.
2. Confirm the event has not already been processed.
3. Replay from the provider dashboard or an internal tool.
4. Verify idempotent behavior.
5. Check logs.

### Investigate a failed background job

1. Locate the job in application logs.
2. Identify the failure category (input, dependency, timeout).
3. Confirm whether a retry is safe.
4. Retry or requeue if appropriate.
5. Record the cause if it recurs.

---

## Troubleshooting

| Symptom | Likely cause | What to check |
|---|---|---|
| App will not start | Missing config | Environment variables |
| API returns 500 | Dependency or database failure | Logs, dependency status pages |
| Background job stuck | Queue or worker issue | Worker health, queue depth |
| Auth fails | Provider config issue | Redirect URLs and credentials |
| Webhook fails | Signature / config issue | Webhook secret and payload |

---

## Incident response

For anything user-facing or worse, the short loop:

1. Assess impact.
2. Stop or mitigate the failing workflow.
3. Check logs and monitoring.
4. Roll back if needed.
5. Communicate status.
6. Record root cause and follow-ups.

For a significant incident, complete a full blameless post-mortem (see `INCIDENT.md`) and track every action item as a real task.
