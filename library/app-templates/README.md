# App Templates

Starter kits organized by **app type → technology**. Each template gives you a recommended project layout, stack-specific guidance, and a ready-to-use AI config file tuned to that stack.

## Catalog

| App type | Technology | Status |
|---|---|---|
| [web-app](web-app/) | [nextjs-tailwind](web-app/nextjs-tailwind/) | ✅ built |
| web-app | [react-typescript](web-app/react-typescript/) | ✅ built |
| web-app | [django](web-app/django/) | ✅ built |
| web-app | [aspnet-core-mvc](web-app/aspnet-core-mvc/) | ✅ built |
| web-app | [astro-static](web-app/astro-static/) | ✅ built |
| [api-service](api-service/) | [fastapi](api-service/fastapi/) | ✅ built |
| api-service | [dotnet-aspnet-core](api-service/dotnet-aspnet-core/) | ✅ built |
| api-service | [go-services](api-service/go-services/) | ✅ built |
| api-service | [rust-axum](api-service/rust-axum/) | ✅ built |
| api-service | [nestjs](api-service/nestjs/) | ✅ built |
| [cli](cli/) | [go-cobra](cli/go-cobra/) | ✅ built |
| cli | [python-typer](cli/python-typer/) | ✅ built |
| [mobile](mobile/) | [react-native](mobile/react-native/) | ✅ built |

## How a template is structured

```
app-templates/<type>/<tech>/
├── README.md     # what it is, recommended layout, stack guidance, how to use
└── AGENTS.md     # stack-tuned AI context file (works with codex/cursor/windsurf; copy as CLAUDE.md/GEMINI.md for those tools)
```

## Use a template

1. Scaffold your project with the stack's own tooling (`create-next-app`, `uv`/`poetry`, `cobra-cli`, `create-expo-app`, …).
2. Copy the template's `AGENTS.md` into your repo root — it's the stack-tuned context file.
3. Layer in a tool kit from [`../tools/`](../tools/) for the AI CLI you use (subagents, commands, rules).
4. Adjust the placeholders to your project's specifics.

## Adding a template

Follow an existing one. Keep the `AGENTS.md` aligned with [`../shared/standards/`](../shared/standards/) and focused on what's stack-specific: layout, naming, testing, dependency choices, and framework do/avoid rules.
