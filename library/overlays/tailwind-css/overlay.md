# Tailwind CSS overlay

UI guidance for projects using Tailwind CSS. Layer this onto your stack's conventions. Tailwind's power is token discipline and composability; its failure mode is utility soup and hardcoded one-offs. The rules below keep it readable.

## Components

- Compose utilities in markup for layout and styling. That's the intended workflow — don't fight it with a parallel CSS file.
- When the same class group repeats and starts hiding intent, **extract a component** (or a small helper), not an `@apply` block. Components carry meaning; `@apply` soup doesn't.
- Use a class-merge helper (e.g. `cn()` / `clsx` + `tailwind-merge`) for conditional and override-able classes instead of string concatenation.
- Keep class ordering consistent — let `prettier-plugin-tailwindcss` sort it so diffs and reviews stay clean.
- Prefer semantic layout wrappers (`<header>`, `<nav>`, `<main>`, `<section>`) over deeply nested utility-only `<div>`s.

## Theming and design tokens

- Define design tokens in the Tailwind theme (CSS variables under `@theme` in v4, or `theme.extend` in v3): colors, spacing, radius, typography. Use them via classes (`bg-primary`, `rounded-card`).
- Never hardcode raw values when a token exists. Reach for an **arbitrary value** (`w-[327px]`, `text-[#3a3a3a]`) only when no token fits — and treat each one as a signal that a token may be missing.
- Drive light/dark and brand variants through CSS variables behind the tokens (swap variable values under `.dark`), not by duplicating styles per mode.
- Keep responsive, `hover:`, `focus:`, and `dark:` variants deliberate. Add the ones the design needs; don't pile on speculative variants.

## Accessibility

- Preserve visible focus states — keep `focus-visible:` rings; don't `outline-none` without an equivalent visible indicator.
- Don't rely on color alone for state or affordance (error, success, active, disabled). Pair it with text, an icon, or an `aria-*` attribute.
- Check contrast for text on tinted backgrounds when you customize the palette.
- Tailwind styles, it doesn't add semantics — use real elements (`<button>`, `<a>`, `<label>`) and ARIA where needed; a styled `<div>` is not a button.

## Styling boundaries

- Don't run a competing global CSS system (Bootstrap, another framework's reset/utilities) alongside Tailwind casually — pick one to own resets, spacing, and layout.
- Avoid scattered arbitrary values; if the same exception recurs, promote it to a token and document why.
- Keep custom CSS minimal — for the rare thing utilities can't express, scope it tightly rather than adding broad global rules.
- Don't override Tailwind's generated utilities with higher-specificity selectors; adjust the theme or restructure the markup instead.
