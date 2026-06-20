# Security Standards

- **Never commit secrets.** Use env vars / a secret manager; keep `.env` out of git.
- **Validate and encode at boundaries.** Treat all external input as hostile; parameterize queries; encode output.
- **Authenticate, then authorize** every protected operation; deny by default.
- **Least privilege** for tokens, service accounts, DB users, and cloud roles.
- **Don't log sensitive data** (credentials, PII, tokens). Scrub before logging.
- **Keep dependencies current**; run `npm/pnpm/pip/cargo/bundle audit` in CI and triage findings.
- **Use vetted crypto.** No homegrown crypto; use platform CSPRNGs for tokens.
- **Rate-limit and throttle** auth and expensive endpoints.
- **Fail closed.** On error, deny access rather than fall through.

## OWASP Top 10 — where it's handled

| Risk | Mitigation |
|---|---|
| Broken access control | Authorize every request server-side; deny by default |
| Cryptographic failures | TLS in transit; AES-GCM at rest; hash passwords (below) |
| Injection | Parameterized queries; validate/encode all input |
| Insecure design | Threat-model risky flows; rate-limit; least privilege |
| Security misconfiguration | Hardened defaults; no debug in prod; minimal surface |
| Vulnerable components | Dependency audit in CI; patch promptly |
| Auth failures | MFA where possible; lock-out/throttle; rotate tokens |
| Integrity failures | Verify signatures; pin/lock dependencies |
| Logging failures | Log authN/authZ events; alert on anomalies (no secrets) |
| SSRF | Allowlist outbound hosts; block internal metadata IPs |

## Crypto guidance

- **Passwords:** `argon2id` (preferred) or `bcrypt`. Never store plaintext or reversible.
- **Symmetric encryption:** AES-256-GCM (authenticated). Unique nonce per message.
- **Tokens/IDs:** CSPRNG (`crypto.randomBytes`, `secrets.token_urlsafe`).
- **Avoid:** MD5, SHA-1, DES/3DES, ECB mode, custom ciphers, `Math.random()` for secrets.

## Parameterized query

Bind values; never concatenate user input into SQL.

```ts
// good — driver escapes the value
db.query("SELECT * FROM users WHERE email = $1", [email]);
// never
db.query(`SELECT * FROM users WHERE email = '${email}'`);
```
