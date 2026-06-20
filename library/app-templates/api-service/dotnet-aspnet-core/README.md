# ASP.NET Core Web API (API service)

A starter for an HTTP API on .NET + ASP.NET Core, in C#. Pinned to **.NET 8 (LTS)**;
.NET 9 works the same way — see the note below.

## What ships in this template

Real, droppable config plus a minimal runnable example (not just docs):

- `.editorconfig` — `dotnet format` rules + analyzer severities.
- `.gitignore` — standard .NET ignores (bin/obj, test results, secrets).
- `Dockerfile` — multi-stage build on the `mcr.microsoft.com/dotnet` SDK/ASP.NET images, runs non-root.
- `.github/workflows/ci.yml` — restore → `format --verify-no-changes` → build → test.
- `example/` — a minimal `Widgets` slice: DTO records, a FluentValidation validator, a thin
  versioned controller, a service, an EF Core `DbContext`, a wired `Program.cs`, and a
  `WebApplicationFactory<Program>` xUnit integration test. See [`example/README.md`](example/README.md).

## Scaffold

```bash
dotnet new webapi -n MyApi --use-controllers && cd MyApi

# Validation + logging (referenced throughout this template)
dotnet add package FluentValidation.AspNetCore
dotnet add package Serilog.AspNetCore

# API versioning — install explicitly (not in the default template)
dotnet add package Asp.Versioning.Mvc
dotnet add package Asp.Versioning.Mvc.ApiExplorer

# Swagger/OpenAPI — NOTE: Swashbuckle is NOT included in the .NET 9 webapi
# template (it switched to the built-in OpenAPI doc generator). Add it explicitly
# if you want the classic Swagger UI:
dotnet add package Swashbuckle.AspNetCore

# EF Core (pick a provider; InMemory is used by the example/test)
dotnet add package Microsoft.EntityFrameworkCore.InMemory

# Tests
dotnet new xunit -o ../MyApi.Tests
dotnet add ../MyApi.Tests package Microsoft.AspNetCore.Mvc.Testing
dotnet add ../MyApi.Tests package Microsoft.EntityFrameworkCore.InMemory
dotnet sln ../MyApi.sln add MyApi.Tests   # if using a solution
```

> **.NET 8 vs 9.** This template pins **.NET 8 LTS** (`Dockerfile` and `ci.yml` use the
> `8.0` SDK / `8.0.x`). To target .NET 9, bump the `TargetFramework` to `net9.0`, the
> Docker base-image tags to `9.0`, and `dotnet-version` to `9.0.x`. On .NET 9, remember
> Swashbuckle is no longer scaffolded — add it (above) or use the built-in
> `Microsoft.AspNetCore.OpenApi` package instead.

## Recommended layout

```
src/MyApi/
  Program.cs            # builder + middleware pipeline + endpoint wiring
  Controllers/          # thin controllers grouped by resource
  Contracts/            # request/response DTOs (records)
  Validation/           # FluentValidation validators
  Services/             # business logic, framework-agnostic
  Data/                 # EF Core DbContext, entities, migrations
  Infrastructure/       # config, auth, DI extensions, cross-cutting
  appsettings.json      # config; secrets via user-secrets / env, not here
tests/MyApi.Tests/      # xUnit; WebApplicationFactory for integration tests
```

The [`example/`](example/) folder is a working instance of exactly this layout.

## Stack guidance

- **Controllers thin, services fat**: keep HTTP concerns in `Controllers/`, business logic in `Services/`.
- **DTOs (records)** for every request and response; never bind or return EF entities directly.
- **Dependency injection** is built in; register services in `Program.cs` with the right lifetime (scoped for per-request).
- **Validation** with FluentValidation or data annotations; validate at the boundary, return `ProblemDetails`.
- **Async** end to end (`async`/`await`, `CancellationToken`); use EF Core async APIs.
- **Config** via `IOptions<T>` from env / user-secrets; never hardcode secrets in `appsettings.json`.
- **Versioning** with `Asp.Versioning.Mvc` (+ `.ApiExplorer`) — install explicitly (`/v1`); document with Swagger/OpenAPI (add `Swashbuckle.AspNetCore`; not in the .NET 9 template).
- **Testing**: xUnit + `WebApplicationFactory<Program>` for integration; mock services for unit tests.
- **Commands**: `dotnet run` · `dotnet test` · `dotnet format` · `dotnet build`.

## Wire up AI

Copy [`AGENTS.md`](AGENTS.md) to your repo root, then add a tool kit from [`../../../tools/`](../../../tools/).
