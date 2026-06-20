# AGENTS.md — NestJS service

## Stack
Node 20+ · NestJS · TypeScript · class-validator · TypeORM/Prisma · Jest.

## Commands
- Run: `npm run start:dev`
- Test: `npm test` · `npm run test:e2e`
- Lint/build: `npm run lint` · `npm run build`

## Conventions
- Thin controllers, fat services; one module per resource. Keep logic out of controllers.
- A DTO (with `class-validator`) for every request; enable a global `ValidationPipe` (whitelist + transform).
- Inject dependencies via providers/modules; never `new` a service or repository.
- Use guards/interceptors for auth and a uniform response, exception filters for a uniform error shape.
- Async end to end with an async ORM driver; never block the event loop.
- Config via `@nestjs/config` from env, typed and validated; secrets never in code.
- Version routes (`/v1`); keep `@nestjs/swagger` in sync with the implementation.

## Do / avoid
- ✅ Return typed DTOs and correct status codes; throw Nest `HttpException`s with clear messages.
- ✅ Use parameterized ORM queries; authenticate then authorize via guards, deny by default.
- ✅ Unit-test services with mocked providers; e2e-test routes with `supertest`.
- ❌ Don't put data-access logic in controllers.
- ❌ Don't catch-and-swallow exceptions or log secrets/PII.

## Guardrails
- Match existing patterns; small verified steps; run `npm run lint` + `npm test` before done.
- Don't add dependencies without flagging them. Don't commit/push unless asked.

(Baselines: `library/shared/standards/` — especially api- and security-standards. Review subagents/commands: `library/tools/`.)
