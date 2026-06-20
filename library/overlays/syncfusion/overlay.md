# Syncfusion overlay

UI guidance for projects using the Syncfusion component suite. Layer this onto your stack's conventions. These are powerful, heavy, licensed controls — the discipline is about standardizing their use and keeping the bundle and accessibility under control.

## Components

- Wrap high-value controls (grid, scheduler, charts, document editor) behind thin, team-approved app components that fix the defaults for theme, locale, formatting, and telemetry. Features configure the wrapper, not the raw control.
- Centralize data adapters, export logic, and value/date formatting in one place per control type, so you don't reconfigure the same grid from scratch in every feature.
- Standardize on one set of defaults for paging, sorting, selection, and editing behavior across grids; deviate only with reason.
- Register the license key once at startup and import the theme stylesheet — without either, controls misbehave or render unstyled.

## Theming and design tokens

- Pick a single Syncfusion theme (`material`, `bootstrap5`, `tailwind`, `fluent`) and apply it app-wide; don't mix themes across screens.
- Customize via the theme's SCSS variables / CSS custom properties rather than overriding generated control classes one control at a time.
- Keep brand colors, spacing, and typography defined in one theme layer that all controls consume; align it with the rest of the app's tokens so Syncfusion screens don't look bolted on.

## Accessibility

- Don't assume uniform accessibility across the suite — advanced controls (grids, schedulers, pivots) vary. Review each data-dense control specifically.
- Exercise keyboard navigation and screen-reader output on grids and dialogs: row/cell navigation, sort/filter controls, action columns, and popups.
- Keep custom cell, column, and template content accessible — provide labels and roles in your templates; a templated action column is easy to leave unlabeled.
- Preserve focus management in modal-like controls (dialogs, popups): focus trap, Escape to close, focus return.

## Styling boundaries

- Don't let each feature configure the same heavy control from zero — that's how defaults drift. Route everything through the shared wrapper.
- Import only the packages and modules you use. The suite is large; unscoped imports bloat the bundle fast.
- Avoid stacking another component framework on top of Syncfusion for the same UI regions — let one suite own data-dense areas.
- Don't fork control styling per screen; change the theme layer instead.
