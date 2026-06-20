# Astro (static / content site)

A starter for a fast, mostly-static content site on Astro.

## What ships in this template

Real, drop-in config plus a minimal worked example:

```
.gitignore                     # Astro/Node ignores
.prettierrc                    # Prettier + prettier-plugin-astro
eslint.config.js               # flat ESLint + eslint-plugin-astro
.github/workflows/ci.yml       # astro check → build → test
example/                       # graft onto a scaffold; see example/README.md
  src/content.config.ts        # Zod-validated `blog` collection
  src/content/blog/hello-world.md
  src/lib/posts.ts             # pure, testable helper
  src/pages/blog/index.astro   # queries via getCollection()
  tests/posts.test.ts          # Vitest unit test
```

Astro ships **no test runner and no linter** of its own. The `test`, `test:e2e`,
and `lint` scripts referenced here (and in `AGENTS.md`) point at tools you must
add — none are installed by default. `astro check` **is** built in (type-checks
`.astro` files and content collections) and needs no extra dev dependency beyond
`astro` itself.

## Scaffold

```bash
npm create astro@latest my-site
```

Then copy the config files above into the project root and graft `example/`
onto `src/` (see [`example/README.md`](example/README.md)).

## Add the tooling (none ship by default)

```bash
npm install -D vitest @playwright/test eslint eslint-plugin-astro prettier prettier-plugin-astro @astrojs/sitemap
```

Add these scripts to `package.json` (Astro's scaffold only gives you
`dev`/`build`/`preview`):

```jsonc
{
  "scripts": {
    "test": "vitest",
    "test:e2e": "playwright test",
    "lint": "eslint ."
  }
}
```

Wire the sitemap into `astro.config.mjs` and set `site` (required for absolute
sitemap URLs):

```js
import { defineConfig } from 'astro/config';
import sitemap from '@astrojs/sitemap';

export default defineConfig({
  site: 'https://example.com',
  integrations: [sitemap()],
});
```

## Recommended layout

```
src/
  pages/            # file-based routing; one route per file (.astro/.md/.mdx)
  layouts/          # shared page shells
  components/        # reusable .astro components; framework islands as needed
  content/          # content collections (Markdown/MDX), schema-validated
  lib/              # framework-agnostic helpers (testable without the Astro runtime)
  styles/           # global + shared CSS
public/             # static assets served verbatim
astro.config.mjs    # integrations, output mode
src/content.config.ts # content collection schemas (Zod)
```

## Stack guidance

- **Static by default**: Astro ships zero JS unless you opt in. Keep it that way for content pages.
- **Islands for interactivity**: add a framework component (React/Vue/Svelte) only where you need it, with the right `client:*` directive (`client:idle`, `client:visible`).
- **Content collections**: put Markdown/MDX in `src/content/`, define a Zod schema in `src/content.config.ts`, query with `getCollection` — type-safe content.
- **Layouts over duplication**: share page shells via `layouts/`; pass content through slots/props.
- **Images**: use Astro's `<Image>` / asset pipeline for optimization.
- **SEO**: set canonical URLs, meta tags, and a sitemap (`@astrojs/sitemap`, wired above).
- **Styling**: scoped styles in `.astro` files; global styles in `styles/`. Tailwind via the official integration if preferred.
- **Testing**: Vitest for component/util units; Playwright for critical pages and links. Neither is bundled — install them (above).
- **Commands**: `npm run dev` · `npm run build` · `npm run preview` · `npx astro check` (built in) · `npm run lint` / `npm run test` (after you add the tooling).

## Deploy

This is a fully static build: `npm run build` emits `dist/`, which is just HTML,
CSS, and assets. Deploy it to any static host:

- **GitHub Pages**: publish `dist/` (e.g. via `actions/upload-pages-artifact` +
  `actions/deploy-pages`). Set `site` and `base` in `astro.config.mjs` to match
  the Pages URL.
- **Netlify / Cloudflare Pages / Vercel**: build command `npm run build`, publish
  directory `dist/`.

No Dockerfile is included on purpose — a static site needs no container or
runtime server; ship the `dist/` folder to a CDN/static host.

## Wire up AI

Copy [`AGENTS.md`](AGENTS.md) to your repo root, then add a tool kit from [`../../../tools/`](../../../tools/). For Claude, copy it as `CLAUDE.md`; for Gemini, `GEMINI.md`.
