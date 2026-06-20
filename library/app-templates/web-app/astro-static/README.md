# Astro (static / content site)

A starter for a fast, mostly-static content site on Astro.

## Scaffold

```bash
npm create astro@latest my-site
```

## Recommended layout

```
src/
  pages/            # file-based routing; one route per file (.astro/.md/.mdx)
  layouts/          # shared page shells
  components/        # reusable .astro components; framework islands as needed
  content/          # content collections (Markdown/MDX), schema-validated
  styles/           # global + shared CSS
public/             # static assets served verbatim
astro.config.mjs    # integrations, output mode
content.config.ts   # content collection schemas (Zod)
```

## Stack guidance

- **Static by default**: Astro ships zero JS unless you opt in. Keep it that way for content pages.
- **Islands for interactivity**: add a framework component (React/Vue/Svelte) only where you need it, with the right `client:*` directive (`client:idle`, `client:visible`).
- **Content collections**: put Markdown/MDX in `src/content/`, define a Zod schema in `content.config.ts`, query with `getCollection` — type-safe content.
- **Layouts over duplication**: share page shells via `layouts/`; pass content through slots/props.
- **Images**: use Astro's `<Image>` / asset pipeline for optimization.
- **SEO**: set canonical URLs, meta tags, and a sitemap (`@astrojs/sitemap`).
- **Styling**: scoped styles in `.astro` files; global styles in `styles/`. Tailwind via the official integration if preferred.
- **Testing**: Vitest for component/util units; Playwright for critical pages and links.
- **Commands**: `npm run dev` · `npm run build` · `npm run preview`.

## Wire up AI

Copy [`AGENTS.md`](AGENTS.md) to your repo root, then add a tool kit from [`../../../tools/`](../../../tools/). For Claude, copy it as `CLAUDE.md`; for Gemini, `GEMINI.md`.
