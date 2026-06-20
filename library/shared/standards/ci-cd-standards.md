# CI/CD Standards

- **CI on every push and PR.** Run build, tests, lint, and typecheck; block merge on failure.
- **Fast and reliable.** Cache dependencies; keep the required pipeline under ~10 minutes; quarantine flaky tests.
- **One command to build, one to test.** Reproducible locally and in CI.
- **Protect the main branch.** Require green CI + review; no direct pushes (see [git-workflow-standards](git-workflow-standards.md)).
- **Automate releases.** Versioning and changelog from commits/tags; immutable build artifacts.
- **Deploy progressively.** Staging before prod; health checks; a documented rollback path.
- **Secrets via the CI secret store**, never in workflow files or logs (see [security-standards](security-standards.md)).
- **Pin action/tool versions** for reproducibility.

## Minimal pipeline

Stages run in order; each gates the next.

```yaml
jobs:
  ci:
    steps:
      - uses: actions/checkout@v4
      - run: npm ci            # install (locked)
      - run: npm run lint      # lint
      - run: npm run typecheck # typecheck
      - run: npm test          # test
      - run: npm run build     # build artifact
  deploy:
    needs: ci
    if: github.ref == 'refs/heads/main'
    steps:
      - run: ./scripts/deploy.sh staging   # then prod after health checks
```

## Required checks before merge

- Lint, typecheck, and the full test suite are green.
- At least one approving review; branch up to date with `main`.
- No high/critical dependency-audit findings unresolved.
- Build produces a deployable, immutable artifact.
