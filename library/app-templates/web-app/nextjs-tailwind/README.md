# Next.js + Tailwind (web app)

A starter for a full-stack web app on Next.js (App Router) + TypeScript + Tailwind CSS.

**Targets:** Next.js 15 · React 19 · Tailwind CSS 4 · Node 20+. (Pin these when scaffolding; the configs and example here assume them.)

## Scaffold

```bash
npx create-next-app@latest my-app --typescript --tailwind --app --eslint --src-dir
```

`create-next-app` defaults to (and we recommend) a **`src/` directory**, so your
code lives under `src/app`, `src/components`, etc. It also wires the `@/*` import
alias to `src/*` in `tsconfig.json` — the configs and `example/` here rely on that.

## What this template ships

These are real, valid drop-in files (copy the ones you want into your scaffold):

| File | Purpose |
|---|---|
| `.gitignore` | Next.js / Node ignores (`.next/`, `node_modules`, env files, test output). |
| `.env.example` | Documents `NEXT_PUBLIC_*` (browser) vs server-only vars. Copy to `.env.local`. |
| `.prettierrc` | Prettier config (+ Tailwind class-sorting plugin). Next ships ESLint already — leave linting to it. |
| `vitest.config.ts` + `vitest.setup.ts` | Minimal Vitest + Testing Library setup (jsdom, `@/*` alias). |
| `playwright.config.ts` | Minimal Playwright config (builds + starts the app, runs `e2e/`). |
| `.github/workflows/ci.yml` | CI: install → lint → typecheck → test → build. |
| `Dockerfile` + `.dockerignore` | Multi-stage image using Next `output: 'standalone'`. |
| `example/` | A Server Component page, a `"use client"` island, a Vitest test, and a Playwright smoke test — the server/client split, end to end. |

> Note: there is **no `package.json` here** — `create-next-app` generates it. Add the test/typecheck scripts below (they are not created for you).

## Add these scripts to `package.json`

`create-next-app` only gives you `dev`, `build`, `start`, `lint`. Add the rest:

```jsonc
{
  "scripts": {
    "dev": "next dev",
    "build": "next build",
    "start": "next start",
    "lint": "next lint",
    "typecheck": "tsc --noEmit",
    "test": "vitest",
    "test:e2e": "playwright test"
  }
}
```

Dev dependencies for the test setup:

```bash
npm i -D vitest @vitejs/plugin-react jsdom @testing-library/react \
  @testing-library/jest-dom @testing-library/user-event @playwright/test
npx playwright install --with-deps chromium
```

For the Prettier Tailwind plugin: `npm i -D prettier prettier-plugin-tailwindcss`.

## Enable `output: 'standalone'` (for the Dockerfile)

In `next.config.ts`:

```ts
import type { NextConfig } from 'next';
const nextConfig: NextConfig = { output: 'standalone' };
export default nextConfig;
```

## Recommended layout

```
src/
  app/              # App Router: routes, layouts, server components by default
    (marketing)/    # route groups
    api/            # route handlers
  components/        # reusable UI; one component per file
    ui/             # design-system primitives
  lib/              # framework-agnostic helpers, data access
  hooks/            # client hooks
e2e/                # Playwright specs (testDir in playwright.config.ts)
```

(Unit/component tests live next to the component, e.g. `counter.test.tsx`; the
config keeps them out of the Playwright run and vice-versa.)

## Stack guidance

- **Server Components by default**; add `"use client"` only when you need interactivity/state. See `example/` for the split.
- **Data fetching** in server components or route handlers; keep secrets server-side (never `NEXT_PUBLIC_`).
- **Tailwind**: compose utilities in JSX; extract repeated patterns into components, not `@apply` soup. Keep design tokens in the Tailwind config.
- **State**: prefer server state + URL; reach for a client store only when needed.
- **Testing**: Vitest + Testing Library for units; Playwright for critical user flows.
- **Commands**: `npm run dev` · `npm run build` · `npm test` · `npm run test:e2e` · `npm run lint` · `npm run typecheck`.

## Wire up AI

Copy [`AGENTS.md`](AGENTS.md) to your repo root, then add a tool kit from [`../../../tools/`](../../../tools/). For Claude, copy it as `CLAUDE.md`; for Gemini, `GEMINI.md`.
