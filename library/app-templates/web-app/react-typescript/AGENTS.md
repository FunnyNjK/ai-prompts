# AGENTS.md — React + TypeScript (Vite SPA)

## Stack
Vite · React · TypeScript (strict) · React Router · TanStack Query · npm.

## Commands
- Dev: `npm run dev`
- Build: `npm run build` (then `npm run preview` to serve the build)
- Test: `npm test` (Vitest) · e2e: `npm run test:e2e` (Playwright)
- Lint/typecheck: `npm run lint` · `npm run typecheck` (`tsc --noEmit`)

## Conventions
- Function components + hooks only; one component per file under `components/`, primitives under `components/ui/`.
- Type props and API responses; no `any`. Keep shared types in `types/`.
- Fetch through a typed API client in `lib/`; use TanStack Query for server state, not raw `useEffect`.
- Prefer local state + URL params; add a global store only for genuinely shared state.
- Lazy-load route chunks; keep components small and single-purpose.

## Do / avoid
- ✅ Co-locate route-specific code under its `routes/` folder.
- ✅ Validate and narrow external data at the boundary before using it.
- ❌ Don't put secrets or API keys in client code — everything in the bundle is public.
- ❌ Don't bypass the formatter/linter or disable strict TS to silence errors.

## Guardrails
- Match existing patterns; small verified steps; run `npm run lint && npm test` before done.
- Don't add dependencies without flagging them. Don't commit/push unless asked.

(Baselines: see `library/shared/standards/`. For review subagents/commands, add a kit from `library/tools/`.)
