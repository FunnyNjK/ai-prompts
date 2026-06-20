# ASP.NET Core Web API (API service)

A starter for an HTTP API on .NET + ASP.NET Core, in C#.

## Scaffold

```bash
dotnet new webapi -n MyApi --use-controllers && cd MyApi
dotnet add package FluentValidation.AspNetCore
dotnet add package Serilog.AspNetCore
dotnet new xunit -o ../MyApi.Tests
dotnet sln ../MyApi.sln add MyApi.Tests   # if using a solution
```

## Recommended layout

```
src/MyApi/
  Program.cs            # builder + middleware pipeline + endpoint wiring
  Controllers/          # thin controllers grouped by resource
  Contracts/            # request/response DTOs (records)
  Services/             # business logic, framework-agnostic
  Data/                 # EF Core DbContext, repositories, migrations
  Infrastructure/       # config, auth, DI extensions, cross-cutting
  appsettings.json      # config; secrets via user-secrets / env, not here
tests/MyApi.Tests/      # xUnit; WebApplicationFactory for integration tests
```

## Stack guidance

- **Controllers thin, services fat**: keep HTTP concerns in `Controllers/`, business logic in `Services/`.
- **DTOs (records)** for every request and response; never bind or return EF entities directly.
- **Dependency injection** is built in; register services in `Program.cs` with the right lifetime (scoped for per-request).
- **Validation** with FluentValidation or data annotations; validate at the boundary, return `ProblemDetails`.
- **Async** end to end (`async`/`await`, `CancellationToken`); use EF Core async APIs.
- **Config** via `IOptions<T>` from env / user-secrets; never hardcode secrets in `appsettings.json`.
- **Versioning** with `Asp.Versioning` (`/v1`); document with Swagger/OpenAPI.
- **Testing**: xUnit + `WebApplicationFactory<Program>` for integration; mock services for unit tests.
- **Commands**: `dotnet run` · `dotnet test` · `dotnet format` · `dotnet build`.

## Wire up AI

Copy [`AGENTS.md`](AGENTS.md) to your repo root, then add a tool kit from [`../../../tools/`](../../../tools/).
