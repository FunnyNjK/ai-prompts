# Example: a minimal `Widgets` slice

A small, idiomatic vertical slice showing how the conventions in the parent
[`README.md`](../README.md) / [`AGENTS.md`](../AGENTS.md) fit together. Copy these
files into the matching folders of a `dotnet new webapi --use-controllers` project
and add the packages listed in the parent README.

| File | Role |
|---|---|
| `Contracts/WidgetDtos.cs` | Request/response **DTO records** — never EF entities over HTTP. |
| `Validation/CreateWidgetRequestValidator.cs` | **FluentValidation** validator, runs at the boundary → 400 + `ProblemDetails`. |
| `Data/Widget.cs` | EF Core **entity**, stays inside the data layer. |
| `Data/AppDbContext.cs` | EF Core **DbContext**. |
| `Services/WidgetService.cs` | Fat **service**: business logic + entity↔DTO mapping. |
| `Controllers/WidgetsController.cs` | Thin **controller**, versioned route `/api/v1/widgets`. |
| `Program.cs` | Wires Serilog, FluentValidation, Asp.Versioning, Swagger, EF Core, DI. |
| `tests/WidgetsApiTests.cs` | xUnit + `WebApplicationFactory<Program>` integration tests. |

## Mapping to the recommended layout

```
src/MyApi/
  Program.cs              ← example/Program.cs
  Contracts/              ← example/Contracts/
  Controllers/            ← example/Controllers/
  Services/               ← example/Services/
  Data/                   ← example/Data/
  Validation/            (+ wired in Program.cs)
tests/MyApi.Tests/
  WidgetsApiTests.cs      ← example/tests/
```

> The example uses `UseInMemoryDatabase` so it runs with no external database.
> Swap in `UseNpgsql` / `UseSqlServer` (and a migration) for real use. The
> integration test overrides the registration with its own in-memory store, so
> tests stay isolated from the app's configured provider.

The test project references the API project and needs:
`Microsoft.AspNetCore.Mvc.Testing`, `Microsoft.EntityFrameworkCore.InMemory`, `xunit`, `xunit.runner.visualstudio`.
