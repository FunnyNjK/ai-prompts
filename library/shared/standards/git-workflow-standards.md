# Git-Workflow Standards

How changes flow from branch to `main`. Enforced by CI and branch protection (see [ci-cd-standards](ci-cd-standards.md)).

- **Short-lived branches off `main`.** Integrate often; long-running branches rot and conflict.
- **Never push to `main` directly.** Every change lands via PR with green CI and review.
- **One logical change per PR.** If you can't summarize it in a sentence, split it.

## Branch naming

`<type>/<short-description>`, kebab-case:

```
feat/cursor-pagination
fix/null-order-total
chore/bump-deps
```

## Conventional Commits

`<type>(<scope>): <summary>` — drives changelog and versioning.

```
feat(orders): add cursor pagination
fix(auth): reject expired refresh tokens
docs(readme): add local-run steps
```

Types: `feat`, `fix`, `docs`, `refactor`, `test`, `chore`, `perf`, `build`, `ci`. A `!` or `BREAKING CHANGE:` footer signals a major bump.

## PR size & scope

- **Aim for < ~400 changed lines.** Small PRs review faster and ship safer.
- **Self-contained:** code + tests + docs together, no unrelated drive-by edits.
- **Describe the why**, link the issue, note how it was verified.

## Rebase, merge, squash

- **Rebase** your branch onto `main` to keep a linear, current history (don't rebase shared/pushed branches others use).
- **Squash-merge** a feature branch so `main` gets one clean Conventional Commit per PR.
- **Merge commits** are fine for long-lived release branches where preserving history matters.
- **Never force-push** to `main` or other people's branches.
