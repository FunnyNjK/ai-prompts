# Bootstrap overlay

A conventional, batteries-included CSS framework: a grid, layout/spacing utilities, and a stock component set (buttons, forms, modals, navs). Fast to stand up and familiar to most teams.

## When to use it

- You want a known-good default look without designing a system from scratch.
- Server-rendered or lightly-interactive UIs — ASP.NET Core MVC/Razor, Django templates, plain HTML, or Angular.
- The team values speed and ubiquity over a bespoke design language.

Reach for a token-driven system (Tailwind, MUI, shadcn/ui) instead if you need a custom design language or heavy client-side composition.

## Install

CDN (quickest — drop into your base layout/template):

```html
<link href="https://cdn.jsdelivr.net/npm/bootstrap@5/dist/css/bootstrap.min.css" rel="stylesheet">
<script src="https://cdn.jsdelivr.net/npm/bootstrap@5/dist/js/bootstrap.bundle.min.js"></script>
```

npm + a bundler (lets you customize via Sass — preferred for anything non-trivial):

```bash
npm install bootstrap @popperjs/core
```

```scss
// styles/app.scss — override variables BEFORE importing Bootstrap
$primary: #2b5cff;
$border-radius: 0.5rem;
@import "bootstrap/scss/bootstrap";
```

Import the compiled CSS (and `bootstrap.bundle` JS, which includes Popper) once at your app's entry point.

## Pairs with

- [`../../app-templates/web-app/aspnet-core-mvc/`](../../app-templates/web-app/aspnet-core-mvc/)
- [`../../app-templates/web-app/django/`](../../app-templates/web-app/django/)
- [`../../app-templates/web-app/astro-static/`](../../app-templates/web-app/astro-static/)

Add the template first, install Bootstrap, then fold [`overlay.md`](overlay.md) into your `AGENTS.md` / `CLAUDE.md` and your component conventions.
