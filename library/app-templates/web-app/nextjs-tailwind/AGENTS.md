# AGENTS.md — Next.js + Tailwind web app

## Stack
Next.js (App Router) · TypeScript (strict) · Tailwind CSS · pnpm.

## Commands
- Dev: `pnpm dev`
- Build: `pnpm build`
- Test: `pnpm test` (Vitest) · e2e: `pnpm test:e2e` (Playwright)
- Lint/typecheck: `pnpm lint` · `pnpm typecheck`

## Conventions
- Server Components by default; `"use client"` only for interactivity.
- Keep secrets and data access server-side (server components / route handlers).
- Components: one per file under `components/`; primitives under `components/ui/`.
- Tailwind utilities in JSX; extract repeated patterns into components. Tokens live in `tailwind.config`.
- Prefer server state + URL params over client global state.

## Do / avoid
- ✅ Co-locate route-specific code under its `app/` segment.
- ✅ Validate route-handler input; type API responses.
- ❌ Don't fetch secrets in client components.
- ❌ Don't bypass the formatter/linter.

## Guardrails
- Match existing patterns; small verified steps; run `pnpm lint && pnpm test` before done.
- Don't add dependencies without flagging them. Don't commit/push unless asked.

(Baselines: see `library/shared/standards/`. For review subagents/commands, add a kit from `library/tools/`.)
