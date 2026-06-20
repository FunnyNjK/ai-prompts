# CI/CD Standards

- **CI on every push and PR.** Run build, tests, lint, and typecheck; block merge on failure.
- **Fast and reliable.** Cache dependencies; keep the required pipeline under ~10 minutes; quarantine flaky tests.
- **One command to build, one to test.** Reproducible locally and in CI.
- **Protect the main branch.** Require green CI + review; no direct pushes.
- **Automate releases.** Versioning and changelog from commits/tags; immutable build artifacts.
- **Deploy progressively.** Staging before prod; health checks; a documented rollback path.
- **Secrets via the CI secret store**, never in workflow files or logs.
- **Pin action/tool versions** for reproducibility.
