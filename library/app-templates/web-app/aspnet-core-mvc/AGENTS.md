# AGENTS.md — ASP.NET Core MVC (C#)

## Stack
ASP.NET Core MVC · C# · Razor views · Entity Framework Core · xUnit · .NET CLI.

## Commands
- Dev: `dotnet run` (or `dotnet watch run`)
- Build: `dotnet build`
- Test: `dotnet test` (xUnit)
- Format: `dotnet format`
- Migrations: `dotnet ef migrations add <Name>` · `dotnet ef database update`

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
- Don't add NuGet packages without flagging them. Don't commit/push unless asked.

(Baselines: see `library/shared/standards/`. For review subagents/commands, add a kit from `library/tools/`.)
