# shadcn/ui overlay

UI guidance for React projects using shadcn/ui. Layer this onto your stack's conventions. The defining trait: generated components are **your code**, not a versioned dependency — treat them as first-party UI primitives and the rest follows.

## Components

- Components live in `components/ui/` after `npx shadcn add ...`. Review each one on the way in and commit it like any other source file.
- Build app components by **composing** these primitives, not by forking them. A `<UserCard>` wraps `Card`; it doesn't copy Card's internals.
- When you need a variant, extend the existing one via `cva` (class-variance-authority) in the primitive, so all call sites share it — don't paste a near-duplicate component.
- Keep the `cn()` helper as the single way to merge/override classes; don't hand-concatenate class strings with template literals.
- Centralize composition helpers and shared variants so the team doesn't end up with the same control implemented three different ways.

## Theming and design tokens

- Theme through the **CSS variables** shadcn defines (`--background`, `--foreground`, `--primary`, `--radius`, etc.) in your global stylesheet. These are the design tokens.
- Reference tokens through the Tailwind classes wired to them (`bg-background`, `text-foreground`, `border-border`) — never hardcode hex colors in components.
- Implement light/dark and brand variants by swapping the CSS-variable values (e.g. under `.dark`), not by branching styles per component.
- Change the global token set in one place; let every primitive inherit it.

## Accessibility

- The accessibility lives in Radix under each primitive. **Preserve it** when you restyle — keep `aria-*` wiring, labels, focus rings, and the Radix `asChild`/slot relationships intact.
- Don't replace Radix primitives with bare `<div>`s to "simplify"; you lose keyboard handling, focus traps, and roles.
- Keep visible focus styling (`focus-visible:` rings). Don't strip outlines when customizing.
- Test dialogs, popovers, dropdown menus, comboboxes, and forms with keyboard only — tab order, Escape, arrow-key navigation, and focus return.
- Associate every input with a visible label via the `Label` primitive and `htmlFor`/`id`.

## Styling boundaries

- Don't regenerate or `add` over a component you've customized without checking how local wrappers depend on it — re-running `add` can overwrite your edits.
- Avoid one-off variant explosions. Each variant should be defined once via `cva` in the primitive, not invented inline at the call site.
- Don't introduce a second component system alongside shadcn/ui; it already gives you owned primitives — extend those.
- Keep arbitrary Tailwind values rare and justified; prefer a token. If a token doesn't exist yet, add it to the CSS variables rather than scattering magic values.
