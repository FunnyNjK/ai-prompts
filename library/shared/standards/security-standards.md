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
