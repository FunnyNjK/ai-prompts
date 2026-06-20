# ASP.NET Core MVC (C#)

A starter for a server-rendered web app on ASP.NET Core MVC + Razor views.

## Scaffold

```bash
dotnet new mvc -n MyApp
cd MyApp
dotnet run
```

## Recommended layout

```
Controllers/        # one controller per resource; thin, delegate to services
Models/             # view models + domain models
Views/              # Razor views, namespaced by controller
  Shared/           # _Layout, partials, _ViewImports
Services/           # business logic, injected via DI
Data/               # EF Core DbContext, migrations, repositories
wwwroot/            # static assets (css, js, lib)
Program.cs          # host + DI + middleware pipeline
appsettings.json    # config; secrets via user-secrets / env vars
Tests/              # xUnit unit + integration tests
```

## Stack guidance

- **Thin controllers**: parse the request, call a service, return a result. Put logic in `Services/`.
- **Dependency injection** for everything; register in `Program.cs`, depend on interfaces.
- **View models, not entities, in views**; never bind domain/EF entities straight to forms.
- **Validate with data annotations + `ModelState`**; check `ModelState.IsValid` before acting.
- **EF Core**: code-first migrations (`dotnet ef migrations add`); use async APIs; avoid N+1 with `Include`.
- **Config & secrets**: `appsettings.{Environment}.json` plus user-secrets/env vars — never commit secrets.
- **Security**: keep anti-forgery tokens on (default), authorize with `[Authorize]`, deny by default.
- **Testing**: xUnit for units; `WebApplicationFactory` for integration tests.
- **Commands**: `dotnet run` · `dotnet build` · `dotnet test` · `dotnet format`.

## Wire up AI

Copy [`AGENTS.md`](AGENTS.md) to your repo root, then add a tool kit from [`../../../tools/`](../../../tools/). For Claude, copy it as `CLAUDE.md`; for Gemini, `GEMINI.md`.
