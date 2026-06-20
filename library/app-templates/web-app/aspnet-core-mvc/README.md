# ASP.NET Core MVC (C#)

A starter for a server-rendered web app on ASP.NET Core MVC + Razor views. Pinned to
**.NET 8 (LTS)**. .NET 9 exists (STS / shorter support window) — bump the `TargetFramework`
and the SDK images if you opt in.

## What ships in this template

```
.editorconfig                       # drives `dotnet format`; analyzer + naming rules
.gitignore                          # .NET / Visual Studio
Dockerfile                          # multi-stage build on mcr aspnet/sdk 8.0
.github/workflows/ci.yml            # restore → format --verify → build → test
example/                            # a real, minimal, runnable app + tests
  MyApp.sln
  MyApp/                            # web app
    MyApp.csproj                    # EF Core (Design + Sqlite), analyzers-as-errors
    Program.cs                      # host + DI + EF + MVC pipeline
    appsettings.json
    Controllers/WidgetsController.cs  # thin controller → service
    Services/{IWidgetService,WidgetService}.cs
    Models/Widget.cs                # EF entity
    ViewModels/WidgetViewModel.cs   # validated view model (not the entity)
    Data/AppDbContext.cs            # EF Core DbContext
    Views/                          # Razor: _Layout, Widgets/Index, Widgets/Create
  MyApp.Tests/                      # xUnit
    MyApp.Tests.csproj              # xunit + Microsoft.AspNetCore.Mvc.Testing
    CustomWebApplicationFactory.cs  # WebApplicationFactory<Program> w/ in-memory SQLite
    WidgetsControllerTests.cs       # integration tests
```

The `example/` app is intentionally minimal — one entity end-to-end (entity → DbContext →
service → controller → view model → view) plus integration tests. Copy the shape, then
delete the widget and build your own.

## Scaffold from scratch

`dotnet new mvc` gives you the web app skeleton but **does not** add EF Core or a test
project — you add those yourself:

```bash
dotnet new mvc -n MyApp
cd MyApp

# EF Core: design-time tools + a provider (SQLite here; swap for .SqlServer / .Npgsql)
dotnet add package Microsoft.EntityFrameworkCore.Design
dotnet add package Microsoft.EntityFrameworkCore.Sqlite

# EF CLI (global, one-time per machine)
dotnet tool install --global dotnet-ef

# Test project: xUnit + the integration-testing host
cd ..
dotnet new xunit -n MyApp.Tests
dotnet add MyApp.Tests package Microsoft.AspNetCore.Mvc.Testing
dotnet add MyApp.Tests reference MyApp/MyApp.csproj

# Tie them together
dotnet new sln -n MyApp
dotnet sln add MyApp/MyApp.csproj MyApp.Tests/MyApp.Tests.csproj
```

Then create the database schema with migrations:

```bash
dotnet ef migrations add InitialCreate --project MyApp
dotnet ef database update --project MyApp
```

## Run, test, format

```bash
dotnet run --project example/MyApp     # dev server (or: dotnet watch run)
dotnet test example/MyApp.sln          # xUnit unit + integration tests
dotnet format example/MyApp.sln        # apply .editorconfig
dotnet format example/MyApp.sln --verify-no-changes   # CI check: fail if unformatted
```

Docker:

```bash
docker build -t myapp .
docker run --rm -p 8080:8080 myapp
```

## Recommended layout

```
Controllers/        # one controller per resource; thin, delegate to services
Models/             # domain / EF entities
ViewModels/         # view models bound in forms (never bind entities)
Views/              # Razor views, namespaced by controller
  Shared/           # _Layout, partials, _ViewImports
Services/           # business logic, injected via DI
Data/               # EF Core DbContext, migrations, repositories
wwwroot/            # static assets (css, js, lib)
Program.cs          # host + DI + middleware pipeline
appsettings.json    # config; secrets via user-secrets / env vars
```

## Stack guidance

- **Thin controllers**: parse the request, call a service, return a result. Put logic in `Services/`.
- **Dependency injection** for everything; register in `Program.cs`, depend on interfaces.
- **View models, not entities, in views**; never bind domain/EF entities straight to forms.
- **Validate with data annotations + `ModelState`**; check `ModelState.IsValid` before acting.
- **EF Core**: code-first migrations (`dotnet ef migrations add`); use async APIs; avoid N+1 with `Include`.
- **Config & secrets**: `appsettings.{Environment}.json` plus user-secrets/env vars — never commit secrets.
- **Security**: keep anti-forgery tokens on (default), authorize with `[Authorize]`, deny by default.
- **Testing**: xUnit for units; `WebApplicationFactory<Program>` for integration tests.
- **Commands**: `dotnet run` · `dotnet build` · `dotnet test` · `dotnet format`.

## Wire up AI

Copy [`AGENTS.md`](AGENTS.md) to your repo root, then add a tool kit from [`../../../tools/`](../../../tools/). For Claude, copy it as `CLAUDE.md`; for Gemini, `GEMINI.md`.
