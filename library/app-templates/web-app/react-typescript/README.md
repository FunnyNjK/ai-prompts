# React + TypeScript (Vite SPA)

A starter for a client-side web app on Vite + React + TypeScript. This template
ships **real, valid config** plus a **minimal worked example** — drop it on top of a
Vite scaffold and you have routing, server-state, testing, CI, and a container build
already wired.

## 1. Scaffold

```bash
npm create vite@latest my-app -- --template react-ts
```

Then copy this template's files into the new project (the `example/` folder stays
self-contained under `example/` so it never collides with Vite's generated `src/`).

## 2. Install the stack

The Vite `react-ts` scaffold gives you **only React + TypeScript + Vite**. The stack
this template assumes — router, server-state, and the test toolchain — is **not**
installed by the scaffold. Add it:

```bash
npm install react-router-dom @tanstack/react-query
npm install -D vitest @testing-library/react @testing-library/jest-dom jsdom @playwright/test
```

(First Playwright run also needs browsers: `npx playwright install --with-deps`.)

## 3. Add the scripts

Vite's scaffold generates `package.json`, so this template intentionally does **not**
ship one. Merge these into the `"scripts"` block of the generated `package.json`:

```jsonc
{
  "scripts": {
    "test": "vitest run",
    "test:e2e": "playwright test",
    "typecheck": "tsc --noEmit",
    "lint": "eslint ."
  }
}
```

(`dev`, `build`, and `preview` already come from the scaffold.)

## What ships in this template

| File | Purpose |
|---|---|
| `.gitignore` | Vite / Node / Playwright ignore rules |
| `.env.example` | `VITE_`-prefixed env template (public — no secrets) |
| `.prettierrc` | Formatter config |
| `vitest.config.ts` + `vitest.setup.ts` | Unit/component tests in jsdom with jest-dom matchers |
| `playwright.config.ts` | Minimal e2e config; boots the dev server |
| `.github/workflows/ci.yml` | install → lint → typecheck → test → build |
| `Dockerfile` + `nginx.conf` + `.dockerignore` | Multi-stage build → nginx serving `dist/` |
| `example/` | A typed API client, a TanStack Query hook, a route component, and a Vitest test |
| `e2e/home.e2e.ts` | Playwright smoke test |
| `AGENTS.md` | Stack rules for AI tools |

## Recommended layout

```
src/
  main.tsx          # app entry; mounts <App>
  App.tsx           # root component + router; wrap in <QueryClientProvider>
  routes/           # one folder per route/page
  components/        # reusable UI; one component per file
    ui/             # design-system primitives
  hooks/            # custom React hooks
  lib/              # framework-agnostic helpers, API client
  types/            # shared TS types
public/             # static assets served as-is
e2e/                # Playwright specs (*.e2e.ts)
```

## Stack guidance

- **Function components + hooks only**; no class components.
- **TypeScript strict mode** on; type props and API responses, avoid `any`.
- **Data fetching**: use TanStack Query (see `example/`) instead of ad-hoc `useEffect`
  fetches; keep secrets out of the bundle (everything ships to the client).
- **State**: prefer local state + URL params; reach for a global store
  (Zustand/Context) only when shared state is real.
- **Routing**: React Router; lazy-load route chunks with `React.lazy` + `Suspense`.
- **Styling**: pick one approach (CSS Modules, Tailwind, CSS-in-JS) and stay consistent.
- **Testing**: Vitest + Testing Library for components; Playwright for critical flows.

## Deploy

This builds to a static `dist/` — host it anywhere that serves static files.

- **Container**: `docker build -t my-app . && docker run -p 8080:80 my-app`
  (multi-stage build → nginx serving `dist/`, with SPA fallback in `nginx.conf`).
- **Static host**: deploy the `dist/` folder to any static host (Netlify, Vercel,
  Cloudflare Pages, S3 + CloudFront, GitHub Pages) — configure an SPA fallback so all
  routes rewrite to `/index.html`.

## Wire up AI

Copy [`AGENTS.md`](AGENTS.md) to your repo root, then add a tool kit from
[`../../../tools/`](../../../tools/). For Claude, copy it as `CLAUDE.md`; for Gemini,
`GEMINI.md`.
