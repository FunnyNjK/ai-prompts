# AGENTS.md — Astro (static / content site)

## Stack
Astro · TypeScript · content collections (Markdown/MDX + Zod) · npm.

## Commands
- Dev: `npm run dev`
- Build: `npm run build` (then `npm run preview` to serve the build)
- Test: `npm test` (Vitest) · e2e: `npm run test:e2e` (Playwright)
- Lint/typecheck: `npm run lint` · `npx astro check`

## Conventions
- Static by default; ship zero client JS on content pages.
- Add framework islands only where interactivity is real, with the narrowest `client:*` directive that works.
- Author content as Markdown/MDX in `src/content/`; define and validate it with a Zod schema in `content.config.ts`; query via `getCollection`.
- Share page shells through `layouts/`; one route per file under `pages/`.
- Use Astro's image/asset pipeline; scope styles in `.astro` files, globals in `styles/`.

## Do / avoid
- ✅ Set canonical URLs, meta tags, and a sitemap for SEO.
- ✅ Keep secrets server-side (env vars); never inline them into shipped pages.
- ❌ Don't hydrate components that don't need interactivity (`client:load` everywhere).
- ❌ Don't bypass content schemas or the formatter/linter.

## Guardrails
- Match existing patterns; small verified steps; run `npm run lint && npm run build` before done.
- Don't add dependencies/integrations without flagging them. Don't commit/push unless asked.

(Baselines: see `library/shared/standards/`. For review subagents/commands, add a kit from `library/tools/`.)
