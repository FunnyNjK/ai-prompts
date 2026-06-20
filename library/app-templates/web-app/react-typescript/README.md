# React + TypeScript (Vite SPA)

A starter for a client-side web app on Vite + React + TypeScript.

## Scaffold

```bash
npm create vite@latest my-app -- --template react-ts
```

## Recommended layout

```
src/
  main.tsx          # app entry; mounts <App>
  App.tsx           # root component + router
  routes/           # one folder per route/page
  components/        # reusable UI; one component per file
    ui/             # design-system primitives
  hooks/            # custom React hooks
  lib/              # framework-agnostic helpers, API client
  types/            # shared TS types
public/             # static assets served as-is
tests/              # Vitest unit + Playwright e2e
```

## Stack guidance

- **Function components + hooks only**; no class components.
- **TypeScript strict mode** on; type props and API responses, avoid `any`.
- **Data fetching**: use a server-state library (TanStack Query) instead of ad-hoc `useEffect` fetches; keep secrets out of the bundle (everything ships to the client).
- **State**: prefer local state + URL params; reach for a global store (Zustand/Context) only when shared state is real.
- **Routing**: React Router; lazy-load route chunks with `React.lazy` + `Suspense`.
- **Styling**: pick one approach (CSS Modules, Tailwind, or a CSS-in-JS lib) and keep it consistent.
- **Testing**: Vitest + Testing Library for components; Playwright for critical user flows.
- **Commands**: `npm run dev` · `npm run build` · `npm test` · `npm run lint`.

## Wire up AI

Copy [`AGENTS.md`](AGENTS.md) to your repo root, then add a tool kit from [`../../../tools/`](../../../tools/). For Claude, copy it as `CLAUDE.md`; for Gemini, `GEMINI.md`.
