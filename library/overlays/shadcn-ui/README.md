# shadcn/ui overlay

Not a dependency — a CLI that **generates component source into your repo**. You get Radix UI primitives styled with Tailwind, copied into `components/ui/` as first-party code you own and edit. Accessibility comes from Radix; look comes from Tailwind + CSS-variable tokens.

## When to use it

- React/Next.js apps already using Tailwind that want accessible primitives without a black-box component library.
- Teams that want to own and customize component source directly.
- Projects where a token-driven, themeable design system matters.

It assumes Tailwind. If you don't want Tailwind, use MUI instead; for non-React stacks, use Bootstrap.

## Install

Requires a Tailwind-configured project. Initialize, then add components as needed:

```bash
npx shadcn@latest init
npx shadcn@latest add button dialog form input
```

`init` writes a `components.json`, sets up the `cn()` helper (`lib/utils.ts`), and defines the CSS-variable theme tokens in your global stylesheet. `add` drops each component's source into `components/ui/` — review and commit it like any other code.

## Pairs with

- [`../../app-templates/web-app/nextjs-tailwind/`](../../app-templates/web-app/nextjs-tailwind/) (the natural fit — Tailwind is already configured)
- [`../../app-templates/web-app/react-typescript/`](../../app-templates/web-app/react-typescript/) (add Tailwind first)

Add the template first, ensure Tailwind is set up, run `shadcn init`, then fold [`overlay.md`](overlay.md) into your `AGENTS.md` / `CLAUDE.md` and your component conventions.
