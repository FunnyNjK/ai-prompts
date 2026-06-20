# AGENTS.md — Next.js + Tailwind web app

## Stack
Next.js 15 (App Router) · React 19 · TypeScript (strict) · Tailwind CSS 4 · Node 20+.
Code lives under a `src/` directory (create-next-app default); `@/*` maps to `src/*`.

## Commands
- Dev: `npm run dev`
- Build: `npm run build`
- Test: `npm test` (Vitest) · e2e: `npm run test:e2e` (Playwright)
- Lint/typecheck: `npm run lint` · `npm run typecheck`

> `test`, `test:e2e`, and `typecheck` are NOT created by create-next-app — add them
> from the snippet in README.md (with the matching dev deps) before relying on them.

## Conventions
- Server Components by default; `"use client"` only for interactivity (see `example/`).
- Keep secrets and data access server-side (server components / route handlers). Never expose secrets via `NEXT_PUBLIC_*`.
- Components: one per file under `src/components/`; primitives under `src/components/ui/`.
- Tailwind utilities in JSX; extract repeated patterns into components. Tokens live in the Tailwind config.
- Prefer server state + URL params over client global state.

## Do / avoid
- ✅ Co-locate route-specific code under its `src/app/` segment.
- ✅ Validate route-handler input; type API responses.
- ❌ Don't fetch secrets in client components.
- ❌ Don't bypass the formatter/linter.

## Guardrails
- Match existing patterns; small verified steps; run `npm run lint && npm test` before done.
- Don't add dependencies without flagging them. Don't commit/push unless asked.

(Engineering baselines: follow your team's coding, testing, security, and API standards.)
