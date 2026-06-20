# AGENTS.md — ASP.NET Core Web API service

## Stack
.NET 8 (LTS, pinned) · ASP.NET Core · C# 12 · EF Core · xUnit. (.NET 9 works — bump
`TargetFramework`, the Docker tags, and `ci.yml` `dotnet-version` to 9.0 together.)

## Commands
- Run: `dotnet run` (or `dotnet watch run`)
- Test: `dotnet test`
- Format/build: `dotnet format` · `dotnet build`

## Conventions
- Thin controllers (`Controllers/`), fat services (`Services/`); keep business logic out of HTTP handlers.
- A DTO (record) for every request and response; never bind or return EF entities directly.
- Register dependencies in `Program.cs` with the correct lifetime (scoped per request).
- Validate at the boundary (FluentValidation / data annotations); return `ProblemDetails` for errors.
- Async end to end with `CancellationToken`; use EF Core async APIs.
- Config via `IOptions<T>` from env / user-secrets; secrets never in `appsettings.json` or code.
- Version routes (`/v1`) with `Asp.Versioning.Mvc` (+ `.ApiExplorer`) — install explicitly. Keep Swagger/OpenAPI in sync; `Swashbuckle.AspNetCore` is NOT in the .NET 9 template, so add it (or use `Microsoft.AspNetCore.OpenApi`).

## Do / avoid
- ✅ Return typed results and correct status codes; use `ProblemDetails` for failures.
- ✅ Use parameterized EF Core / Dapper queries; never string-concat SQL.
- ✅ Authenticate then authorize protected endpoints; deny by default.
- ❌ Don't put data-access logic in controllers.
- ❌ Don't catch-and-swallow exceptions or log secrets/PII.

## Guardrails
- Match existing patterns; small verified steps; run `dotnet format` + `dotnet test` before done.
- Don't add NuGet packages without flagging them. Don't commit/push unless asked.

(Engineering baselines: follow your team's coding, testing, security, and API standards.)
