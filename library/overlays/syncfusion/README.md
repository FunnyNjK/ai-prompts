# Syncfusion overlay

A broad commercial component suite — data grids, charts, schedulers, document editors, and more — aimed at dashboards and enterprise screens. Deep functionality, a heavy surface area, and a license requirement.

## When to use it

- Data-dense, enterprise app UIs: dashboards, admin consoles, reporting, scheduling.
- You need rich controls (grid with grouping/export, charts, gantt, pivot) you don't want to build.
- Available for ASP.NET Core / Blazor, Angular, React, and Vue.

It's commercial (license required) and bundle-heavy. For lighter or design-led UIs, prefer Tailwind, shadcn/ui, MUI, or Bootstrap. Telerik/KendoReact is the comparable alternative in this enterprise-suite tier.

## Install

Per platform — here's the React package set as an example; the ASP.NET Core, Blazor, and Angular packages follow the same shape:

```bash
npm install @syncfusion/ej2-react-grids @syncfusion/ej2-react-charts
```

Two setup steps that are easy to miss:

1. **Register your license key** once at app startup (`registerLicense('...')`). Keep the key in config/secrets, not committed source.
2. **Import the component's CSS/theme** (e.g. the `material`, `bootstrap5`, or `tailwind` theme stylesheet) — controls render unstyled without it.

Import only the packages and modules you actually use; the suite is large.

## Pairs with

- [`../../app-templates/web-app/aspnet-core-mvc/`](../../app-templates/web-app/aspnet-core-mvc/) (ASP.NET Core / Blazor controls)
- [`../../app-templates/web-app/react-typescript/`](../../app-templates/web-app/react-typescript/) (Essential JS 2 React controls)

Add the template first, install and license Syncfusion, then fold [`overlay.md`](overlay.md) into your `AGENTS.md` / `CLAUDE.md` and your component conventions.
