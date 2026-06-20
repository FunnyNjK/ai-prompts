# NestJS (API service)

A starter for an HTTP API on Node + NestJS, in TypeScript.

## Scaffold

```bash
npm i -g @nestjs/cli
nest new my-api && cd my-api
npm i @nestjs/config class-validator class-transformer
nest g resource users         # generates module/controller/service/DTOs
```

## Recommended layout

```
src/
  main.ts             # bootstrap: app factory, global pipes, listen
  app.module.ts       # root module wiring feature modules
  <resource>/         # one module per resource:
    *.controller.ts   #   thin controller (routing, status codes)
    *.service.ts      #   business logic
    dto/              #   request/response DTOs with class-validator
    entities/         #   ORM entities (TypeORM/Prisma)
  common/             # guards, interceptors, filters, pipes
  config/             # typed config via @nestjs/config
test/                 # Jest unit + e2e (supertest)
```

## Stack guidance

- **Controllers thin, services fat**: controllers handle routing/status, services hold logic.
- **DTOs with `class-validator`** for every request; enable a global `ValidationPipe` (whitelist + transform).
- **Dependency injection** via providers and modules; inject services, repositories, and config.
- **Guards + interceptors** for auth, logging, and a uniform response/error shape (exception filters).
- **Async** end to end; use an async ORM driver (TypeORM/Prisma) for DB access.
- **Config** via `@nestjs/config` from env, typed and validated; never hardcode secrets.
- **Versioning** with Nest's URI versioning (`/v1`); document with `@nestjs/swagger`.
- **Testing**: Jest for unit (mock providers) + e2e with `supertest` against the Nest app.
- **Commands**: `npm run start:dev` · `npm test` / `npm run test:e2e` · `npm run lint` · `npm run build`.

## Wire up AI

Copy [`AGENTS.md`](AGENTS.md) to your repo root, then add a tool kit from [`../../../tools/`](../../../tools/).
