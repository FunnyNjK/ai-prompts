# NestJS (API service)

A starter for an HTTP API on Node + NestJS, in TypeScript.

## Scaffold

```bash
npm i -g @nestjs/cli
nest new my-api && cd my-api
npm i @nestjs/config class-validator class-transformer
nest g resource greetings     # generates module/controller/service/DTOs
```

> **`nest new` already gives you the toolchain.** Unlike the other JS app
> templates here, the Nest CLI scaffolds ESLint, Prettier, Jest (unit + e2e),
> and the `start` / `start:dev` / `build` / `lint` / `test` / `test:e2e`
> scripts in `package.json`. So this template ships **config + a minimal
> example only** — it does **not** ship a competing `package.json`. Drop the
> files below into the project `nest new` made for you.

## Pick an ORM

Choose one and install it. **Prisma is recommended** for new services:

```bash
# Prisma (recommended)
npm i prisma @prisma/client
npx prisma init            # creates prisma/schema.prisma + adds DATABASE_URL

# — or — TypeORM (closer to Nest's DI, decorator entities)
npm i @nestjs/typeorm typeorm pg
```

Either way, set `DATABASE_URL` in `.env` (see `.env.example`).

## What ships in this template

| File | Purpose |
|---|---|
| `.nvmrc` | Pins Node 22 (`actions/setup-node` reads it; add an `engines` note — see below). |
| `.env.example` | Documented env vars; copy to `.env`. |
| `.gitignore` | Node / dist / coverage / `.env`. |
| `.github/workflows/ci.yml` | CI: install → lint → build → test → test:e2e. |
| `Dockerfile` | `node:22-slim` multi-stage build; `npm ci`, build, run `dist/main` as non-root. |
| `example/src/config/env.validation.ts` | Typed, **validated** env schema (class-validator). |
| `example/src/main.ts` | Bootstrap with the global `ValidationPipe` wired up. |
| `example/src/app.module.ts` | Root module; `ConfigModule.forRoot({ validate })`. |
| `example/src/greetings/` | A resource module: controller (thin) + service (fat) + DTO. |
| `example/src/greetings/greetings.controller.spec.ts` | Jest unit test with a **mocked** provider. |
| `example/test/greetings.e2e-spec.ts` | `supertest` e2e test against the Nest app. |

Move `example/src/*` into your project's `src/`, the e2e spec into `test/`,
and merge `.env.example` / `.nvmrc` / `Dockerfile` / CI into the root.

### engines note for package.json

Pin the runtime so CI and contributors match `.nvmrc`:

```jsonc
// package.json
"engines": { "node": ">=22" }
```

## Typed, validated config

`@nestjs/config` loads env; **validation** happens at boot so the process
fails fast on bad config. `example/src/config/env.validation.ts` does this with
`class-validator`, passed to `ConfigModule.forRoot({ validate })`:

```ts
@IsEnum(Environment) NODE_ENV: Environment = Environment.Development;
@IsInt() @Min(1) @Max(65535) PORT = 3000;
// validate() throws on the first bad value → boot aborts.
```

(Prefer Joi? `npm i joi` and pass `validationSchema` to `forRoot` instead.)

## Recommended layout

```
src/
  main.ts             # bootstrap: app factory, global pipes, listen
  app.module.ts       # root module wiring feature modules + config
  config/             # typed, validated env schema
  <resource>/         # one module per resource:
    *.controller.ts   #   thin controller (routing, status codes)
    *.service.ts      #   business logic
    dto/              #   request/response DTOs with class-validator
    entities/         #   ORM entities (Prisma/TypeORM)
  common/             # guards, interceptors, filters, pipes
test/                 # Jest e2e (supertest); unit *.spec.ts sit next to source
```

## Stack guidance

- **Controllers thin, services fat**: controllers handle routing/status, services hold logic.
- **DTOs with `class-validator`** for every request; enable a global `ValidationPipe` (whitelist + transform).
- **Dependency injection** via providers and modules; inject services, repositories, and config.
- **Guards + interceptors** for auth, logging, and a uniform response/error shape (exception filters).
- **Async** end to end; use an async ORM driver (Prisma/TypeORM) for DB access.
- **Config** via `@nestjs/config` from env, typed and validated; never hardcode secrets.
- **Versioning** with Nest's URI versioning (`/v1`); document with `@nestjs/swagger`.
- **Testing**: Jest for unit (mock providers) + e2e with `supertest` against the Nest app.
- **Commands**: `npm run start:dev` · `npm test` / `npm run test:e2e` · `npm run lint` · `npm run build`.

## Wire up AI

Copy [`AGENTS.md`](AGENTS.md) to your repo root, then add a tool kit from [`../../../tools/`](../../../tools/).
