# Bootstrap overlay

UI guidance for projects using Bootstrap 5. Layer this onto your stack's conventions. Bootstrap is conventional and fast — its main risk is override sprawl, so the discipline below is about staying inside its system.

## Components

- Use the stock components and layout/spacing utilities before writing custom CSS. Most UIs can be built from the grid, `btn`, `card`, `form-*`, `modal`, `nav`, and the spacing scale alone.
- Compose with utility classes (`d-flex`, `gap-*`, `mt-*`, `text-*`) rather than one-off rules. Reach for custom CSS only when no utility fits.
- For repeated markup (a card layout, a form row), extract a partial/component in your framework instead of copy-pasting class strings.
- Load the JS bundle (`bootstrap.bundle.js`, which includes Popper) for interactive components — modals, dropdowns, tooltips, collapse. Don't reimplement their behavior by hand.

## Theming and design tokens

- Customize through **Sass variables**, not by overriding compiled classes. Set `$primary`, `$border-radius`, `$font-family-base`, the spacer scale, etc. *before* `@import "bootstrap/scss/bootstrap"`.
- Centralize all overrides in one Sass entry file. One place owns the theme; features consume it.
- Import only the Sass partials you need if bundle size matters — but keep the import list in that same central file.
- Treat CSS variables Bootstrap emits (`--bs-*`) as read-only outputs of the theme, not as a second place to set brand values.

## Accessibility

- Keep Bootstrap's semantic markup and ARIA attributes intact when you wrap or restyle a component — `aria-*`, `role`, and `for`/`id` pairings carry real behavior.
- Preserve visible focus, validation, and disabled states. Don't strip outlines or hide `:focus-visible` styling.
- Use real elements: `<button>` for actions, `<a>` for navigation. Don't make a clickable `<div>`.
- Pair `is-invalid` / `is-valid` with visible, programmatically-associated messages — color alone is not enough.
- Test keyboard flow (tab order, Escape to close, focus return) on modals, dropdowns, and offcanvas.

## Styling boundaries

- Don't stack a second component system (MUI, a Kendo/Telerik suite, another CSS framework) on top of Bootstrap without a clear ownership rule for layout, spacing, and z-index. Pick one.
- Avoid `!important`-heavy override chains. If you're fighting specificity, change the Sass variable or restructure the markup instead.
- No ad-hoc inline styles or scattered magic numbers — go through the spacer scale and theme variables.
- Keep custom CSS minimal, purposeful, and co-located with the component it styles.
