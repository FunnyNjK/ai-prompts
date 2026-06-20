# Next.js + Tailwind (web app)

A starter for a full-stack web app on Next.js (App Router) + TypeScript + Tailwind CSS.

## Scaffold

```bash
npx create-next-app@latest my-app --typescript --tailwind --app --eslint
```

## Recommended layout

```
app/                # App Router: routes, layouts, server components by default
  (marketing)/      # route groups
  api/              # route handlers
components/          # reusable UI; one component per file
  ui/               # design-system primitives
lib/                # framework-agnostic helpers, data access
hooks/              # client hooks
tests/              # Vitest unit + Playwright e2e
```

## Stack guidance

- **Server Components by default**; add `"use client"` only when you need interactivity/state.
- **Data fetching** in server components or route handlers; keep secrets server-side.
- **Tailwind**: compose utilities in JSX; extract repeated patterns into components, not `@apply` soup. Keep design tokens in `tailwind.config`.
- **State**: prefer server state + URL; reach for a client store only when needed.
- **Testing**: Vitest + Testing Library for units; Playwright for critical user flows.
- **Commands**: `pnpm dev` · `pnpm build` · `pnpm test` · `pnpm lint`.

## Wire up AI

Copy [`AGENTS.md`](AGENTS.md) to your repo root, then add a tool kit from [`../../../tools/`](../../../tools/). For Claude, copy it as `CLAUDE.md`; for Gemini, `GEMINI.md`.
