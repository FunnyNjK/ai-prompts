# AGENTS.md — ASP.NET Core MVC (C#)

## Stack
ASP.NET Core MVC · C# · **.NET 8 (LTS)** · Razor views · Entity Framework Core (SQLite) · xUnit · .NET CLI.
(.NET 9 exists as the current STS; this template pins to 8 LTS. Bump `TargetFramework` + SDK images to opt in.)

## Project shape
A runnable example ships under `example/` — `MyApp` (web) + `MyApp.Tests` (xUnit), tied by `MyApp.sln`.
Note: `dotnet new mvc` does **not** add EF Core or a test project — those are added separately
(`dotnet add package Microsoft.EntityFrameworkCore.{Design,Sqlite}`, `dotnet new xunit` +
`Microsoft.AspNetCore.Mvc.Testing`). See README for the exact commands.

## Commands
- Dev: `dotnet run --project example/MyApp` (or `dotnet watch run`)
- Build: `dotnet build example/MyApp.sln`
- Test: `dotnet test example/MyApp.sln` (xUnit)
- Format: `dotnet format example/MyApp.sln` · check: `dotnet format example/MyApp.sln --verify-no-changes`
- Migrations: `dotnet ef migrations add <Name> --project example/MyApp` · `dotnet ef database update --project example/MyApp`
  (requires `dotnet tool install --global dotnet-ef`)

## Conventions
- Thin controllers: parse request, call a service, return a result. Business logic lives in `Services/`.
- Register dependencies in `Program.cs` and inject via constructor; depend on interfaces.
- Bind view models in views/forms, never EF/domain entities directly.
- Validate with data annotations and check `ModelState.IsValid` before acting on input.
- Use async EF Core APIs; avoid N+1 with `Include`/projection; one migration per schema change.
- Read config from `appsettings.{Environment}.json` + user-secrets/env vars.

## Do / avoid
- ✅ Keep anti-forgery tokens enabled; gate protected actions with `[Authorize]` (deny by default).
- ✅ Use parameterized EF queries; let Razor auto-encode output.
- ❌ Don't commit secrets or connection strings; don't disable anti-forgery/HTTPS redirection.
- ❌ Don't put data access or business logic in controllers or views.

## Guardrails
- Match existing patterns; small verified steps; run `dotnet format && dotnet test` before done.
- Build treats warnings as errors (analyzers on); keep it clean.
- Don't add NuGet packages without flagging them. Don't commit/push unless asked.

(Engineering baselines: follow your team's coding, testing, security, and API standards.)
