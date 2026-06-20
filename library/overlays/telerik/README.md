# Telerik overlay

A commercial enterprise control suite (Telerik UI for ASP.NET Core/MVC/Blazor, Kendo UI for jQuery/Angular, KendoReact) built for data-heavy workflows — grids, schedulers, charts, editors, and rich form controls. Deep features, a license requirement, and a large surface to manage.

## When to use it

- Enterprise app UIs centered on grids, forms, dialogs, and data tooling.
- You need production-grade controls (virtualized grid, export, filtering, scheduling) you don't want to build or maintain.
- Available for ASP.NET Core / Blazor, Angular (Kendo UI), and React (KendoReact).

It's commercial (license required) and heavy. For lighter or design-led UIs, prefer Tailwind, shadcn/ui, MUI, or Bootstrap. Syncfusion is the comparable suite in this tier.

## Install

Per platform — KendoReact shown as an example; ASP.NET Core, Blazor, and Angular packages follow the same shape:

```bash
npm install @progress/kendo-react-grid @progress/kendo-theme-default
```

Two setup steps that are easy to miss:

1. **Activate your license** (Telerik/Kendo license key via their CLI or env var) — builds warn or watermark without it. Keep the key in secrets, not committed source.
2. **Import a Kendo theme** (`default`, `bootstrap`, `material`, or `fluent`) — controls render unstyled otherwise.

Install only the component packages you use; the suite is large.

## Pairs with

- [`../../app-templates/web-app/aspnet-core-mvc/`](../../app-templates/web-app/aspnet-core-mvc/) (Telerik UI for ASP.NET Core / Blazor)
- [`../../app-templates/web-app/react-typescript/`](../../app-templates/web-app/react-typescript/) (KendoReact)

Add the template first, install and license Telerik, then fold [`overlay.md`](overlay.md) into your `AGENTS.md` / `CLAUDE.md` and your component conventions.
