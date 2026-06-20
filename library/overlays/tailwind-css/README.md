# Tailwind CSS overlay

Utility-first styling: you compose small classes (`flex`, `gap-4`, `text-sm`, `bg-primary`) directly in markup, with the design system encoded as tokens in the Tailwind theme. Not a component library — a styling system you build components on top of.

## When to use it

- React/Next.js, Astro, or any component-based frontend where you want full control over the look.
- Teams comfortable with utilities in markup who value a tokenized, consistent design system.
- A foundation for shadcn/ui (which is built on Tailwind).

It's styling only — you supply or layer the components (shadcn/ui, Headless UI, your own). For a ready-made component set, pair with shadcn/ui or pick MUI/Bootstrap instead.

## Install

The nextjs-tailwind template ships Tailwind configured. To add it elsewhere:

```bash
npm install -D tailwindcss @tailwindcss/postcss
```

Tailwind v4 is CSS-first — import it and declare tokens in your stylesheet:

```css
/* app.css */
@import "tailwindcss";

@theme {
  --color-primary: #2b5cff;
  --radius-card: 0.5rem;
}
```

Optional but recommended: `prettier-plugin-tailwindcss` to keep class order consistent.

## Pairs with

- [`../../app-templates/web-app/nextjs-tailwind/`](../../app-templates/web-app/nextjs-tailwind/) (already configured)
- [`../../app-templates/web-app/react-typescript/`](../../app-templates/web-app/react-typescript/)
- [`../../app-templates/web-app/astro-static/`](../../app-templates/web-app/astro-static/)

Add the template first, set up Tailwind, then fold [`overlay.md`](overlay.md) into your `AGENTS.md` / `CLAUDE.md` and your styling conventions. Often paired with the [shadcn-ui](../shadcn-ui/) overlay for components.
