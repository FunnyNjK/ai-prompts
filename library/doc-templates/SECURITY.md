# Security Model — &lt;project-name&gt;

> How this project authenticates, authorizes, classifies data, manages secrets, and logs. Pairs with `THREAT_MODEL.md`: this document states the posture, the threat model stress-tests it.

## Document metadata

| Field | Value |
|---|---|
| Owner | `<architect / security reviewer>` |
| Status | Draft / Approved / Superseded |
| Last updated | `<YYYY-MM-DD>` |
| Approval owner | `<product / technical owner>` |

---

## Security summary

Describe the overall posture in a few sentences: what must be protected, and the main controls that protect it.

> Any project handling Personal, Financial, Health, or Secret data should ship a companion `THREAT_MODEL.md`.

---

## Data classification scheme

Use these labels in the Sensitive data table below and in `PROJECT.md`:

- **Public** — intended for the open web; needs integrity, not confidentiality.
- **Internal** — operational data; not catastrophic to leak, but not public.
- **Personal** — PII that identifies a person directly or indirectly (names, emails, user-linked IPs).
- **Financial** — payment metadata, account identifiers, transaction history.
- **Health** — protected health information; triggers stricter regulated handling.
- **Secret** — credentials, API keys, webhook secrets, tokens. Never logged, never returned to clients, never stored unencrypted.

---

## Sensitive data

| Data | Sensitivity | Stored where | Protection |
|---|---|---|---|
| `<data>` | Low / Medium / High | `<store>` | `<encryption, access control>` |

---

## Authentication

- Provider: `<provider>`
- Public routes: `<routes>`
- Protected routes: `<routes>`
- Session / token behavior: `<expiry, refresh, storage>`

---

## Authorization

| Role | Permissions |
|---|---|
| Anonymous | `<permissions>` |
| User | `<permissions>` |
| Admin | `<permissions>` |

---

## Secret management

Secrets must never be committed to source control.

| Secret | Local dev | Production |
|---|---|---|
| `<SECRET_NAME>` | `.env.local` | `<secret manager / platform settings>` |

---

## Webhook security

For each inbound webhook:

| Provider | Endpoint | Verification | Idempotency |
|---|---|---|---|
| `<provider>` | `<path>` | Signature verification | Required / Not required |

---

## Input validation

Validate all external input before use:

- Browser form input
- API request bodies
- Query parameters
- Route parameters
- Webhook payloads
- File uploads
- Third-party callbacks

---

## Logging rules

Do log:

- Correlation IDs
- Request path and status
- Provider event IDs
- Non-sensitive operational metadata
- Validation-failure categories

Do not log:

- Passwords
- API keys and tokens
- Full payment or financial payloads
- Sensitive personal data
- Raw webhook secrets

---

## Security headers

Recommended baseline:

- `Content-Security-Policy`
- `X-Content-Type-Options`
- `Referrer-Policy`
- `Permissions-Policy`
- `Strict-Transport-Security` (where served over HTTPS)

---

## Dependency security

- Commit lockfiles.
- Review new dependencies before adding them.
- Run dependency audit checks in CI.
- Keep dependencies updated.
- Avoid abandoned or unmaintained packages.

---

## Security smoke checklist

- [ ] No secrets committed.
- [ ] `.env.example` contains names only, no real values.
- [ ] Auth required where expected.
- [ ] Authorization enforced server-side.
- [ ] Webhook signatures verified.
- [ ] Inputs validated.
- [ ] Sensitive errors not exposed to users.
- [ ] Logs contain no secrets.
- [ ] CORS is restricted intentionally.
- [ ] Payment / financial data handling is minimal.
