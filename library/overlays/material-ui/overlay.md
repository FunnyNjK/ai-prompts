# Material UI overlay

UI guidance for React projects using MUI (Material UI). Layer this onto your stack's conventions. MUI is theme-driven — the win is consistency through one theme, and the failure mode is style logic drifting away from it.

## Components

- Build from MUI primitives (`Button`, `TextField`, `Dialog`, `DataGrid`, etc.) before reaching for raw elements. They bring behavior and accessibility you'd otherwise reimplement.
- Wrap the components your app uses everywhere (button, text field, modal) in thin app-level components that lock in default props and variants. Features import your wrapper, not MUI directly. This is where consistency is enforced.
- Use the system props and `sx` for layout and one-off adjustments — but when the same `sx` block appears repeatedly, promote it into a wrapper or a `styled()` component.
- Use `styled()` (or theme `components` overrides) for reusable styled variants; reserve `sx` for local, instance-specific tweaks.

## Theming and design tokens

- Define brand values once in `createTheme` — `palette`, `typography`, `spacing`, `shape`, `breakpoints`. These are your design tokens.
- Reference tokens through the theme everywhere: `theme.palette.primary.main`, `theme.spacing(2)`, `sx={{ color: 'primary.main' }}`. Never hardcode hex values or pixel spacing in components.
- Set global component defaults and variant overrides in the theme's `components` key, so a change lands in one place across the app.
- Keep light/dark or brand variants as theme objects; don't fork styling per-component to switch modes.

## Accessibility

- Keep MUI's semantics and ARIA props — pass `aria-label`, `aria-describedby`, and use the component's labeling props instead of swapping in bare `<div>`s.
- Always associate `TextField`/inputs with a visible label; don't rely on placeholder text as the label.
- Audit focus management on `Dialog`, `Menu`, `Drawer`, and `Popover` — focus trap, restore on close, and Escape handling.
- Preserve visible focus rings and the keyboard activation behavior MUI ships. Don't disable focus outlines globally.
- Check color contrast when customizing the palette, especially text on `primary`/`secondary` backgrounds.

## Styling boundaries

- Don't let local `sx` overrides drift away from the theme. If a value matters, it belongs in the theme as a token or component override.
- Don't run two competing theming systems (e.g. MUI theme *and* Tailwind utilities) on the same components without a clear contract for who owns spacing, color, and layout. Pick one as primary.
- Avoid global CSS that fights MUI's Emotion-generated styles; prefer the theme, `styled()`, or `sx`.
- Resist variant explosion — every visual variant should be defined once in the theme or a wrapper, not invented ad hoc at call sites.
