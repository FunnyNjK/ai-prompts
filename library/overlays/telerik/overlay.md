# Telerik overlay

UI guidance for projects using the Telerik / Kendo UI control suite. Layer this onto your stack's conventions. These are rich, licensed, data-heavy controls — the discipline is wrapping them behind team conventions so the same configuration isn't repeated and rebuilt across the app.

## Components

- Create thin shared wrappers for high-value controls — grid, scheduler, form, dialog, dropdowns. Features use the wrapper with your defaults; they don't wire the raw vendor control directly.
- Centralize the recurring config in those wrappers: data loading/adapters, localization, value/date formatting, paging, sorting, selection, and default toolbar/command setup.
- Standardize one grid behavior baseline (editing mode, filtering, virtualization, export) and reuse it; deviate only with a reason.
- Activate the license at build/startup and import a Kendo theme — without either, controls warn, watermark, or render unstyled.

## Theming and design tokens

- Choose one Kendo theme (`default`, `bootstrap`, `material`, `fluent`) and apply it app-wide; don't mix themes across screens.
- Customize through the theme's SCSS variables / Sass theme build rather than overriding generated control classes control-by-control.
- Keep brand color, spacing, and typography in one theme layer all controls consume, and align it with the rest of the app's tokens so Telerik screens don't look bolted on.

## Accessibility

- Validate keyboard behavior and screen-reader output explicitly on grids and popups — cell/row navigation, sort/filter headers, command columns, dropdowns, and dialogs.
- Keep custom cell templates and action/command columns accessible and testable: label buttons, set roles, and ensure focus reaches templated content.
- Preserve focus management in modal-like controls (windows, dialogs, popups): focus trap, Escape to close, focus return on close.
- Don't assume uniform accessibility across every control — review data-dense ones individually.

## Styling boundaries

- Don't wire raw vendor controls directly across the app when the same settings repeat — route them through the shared wrapper so config lives in one place.
- Keep wrapper APIs lean. Don't grow a bespoke wrapper surface that re-exposes the entire vendor API; wrap what your app actually uses.
- Install and import only the component packages you use — the suite is large and unscoped imports bloat the bundle.
- Let one suite own data-dense regions; don't stack another component framework on top of Telerik for the same UI.
